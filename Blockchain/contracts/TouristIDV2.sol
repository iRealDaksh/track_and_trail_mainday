// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title TouristIDV2 - Enhanced Digital Tourist ID Platform
 * @dev Blockchain-based tourist identification system with hash-based IDs and OTP system
 * @author Digital Tourist ID Platform
 */
contract TouristIDV2 {
    
    // Struct for tourist information (minimal on-chain data)
    struct Tourist {
        bytes32 touristIdHash;        // Unique hash identifier (like 0x...)
        address touristAddress;       // Tourist's wallet address
        uint256 arrivalDate;          // Arrival timestamp
        uint256 departureDate;        // Departure timestamp
        address issuer;               // Who issued this ID
        bool isActive;                // Active status
        string[] visitedLocations;    // Array of visited locations
        uint256 registrationTime;     // Registration timestamp
        uint256 safetyScore;          // Tourist safety score (0-100)
        bool emergencyFlag;           // Emergency flag for authorities
        string lastKnownLocation;     // Last known location
        uint256 lastLocationUpdate;   // Last location update timestamp
    }
    
    // Admin/Issuer roles
    address public owner;
    mapping(address => bool) public isIssuer;
    
    // State variables
    uint256 public totalTourists = 0;
    
    // Mappings for hash-based system
    mapping(bytes32 => Tourist) public tourists;                    // touristIdHash => Tourist
    mapping(address => bytes32) public addressToTouristId;          // address => touristIdHash
    mapping(string => bytes32) public passportToTouristId;          // passportHash => touristIdHash
    mapping(bytes32 => bool) public usedTouristIds;                 // Check if touristIdHash is used
    mapping(bytes32 => bool) public revokedTouristIds;              // Track revoked IDs
    mapping(bytes32 => uint256) public otpExpiry;                   // OTP expiry timestamp
    
    // Events for audit trail
    event TouristRegistered(
        bytes32 indexed touristIdHash, 
        address indexed touristAddress, 
        address indexed issuer,
        uint256 arrivalDate,
        uint256 departureDate,
        string passportHash
    );
    
    event TouristRevoked(
        bytes32 indexed touristIdHash,
        address indexed issuer,
        string reason
    );
    
    event LocationVisited(
        bytes32 indexed touristIdHash, 
        string location,
        uint256 timestamp
    );
    
    event TouristLoggedIn(
        bytes32 indexed touristIdHash, 
        address indexed touristAddress,
        uint256 timestamp
    );
    
    event OTPGenerated(
        bytes32 indexed touristIdHash,
        uint256 expiryTime
    );
    
    event EmergencyFlagged(
        bytes32 indexed touristIdHash,
        address indexed flaggedBy,
        string reason,
        uint256 timestamp
    );
    
    event SafetyScoreUpdated(
        bytes32 indexed touristIdHash,
        uint256 oldScore,
        uint256 newScore,
        string reason
    );
    
    event LocationUpdated(
        bytes32 indexed touristIdHash,
        string location,
        uint256 latitude,
        uint256 longitude,
        uint256 timestamp
    );
    
    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }
    
    modifier onlyIssuer() {
        require(isIssuer[msg.sender] || msg.sender == owner, "Only issuer can call this function");
        _;
    }
    
    modifier onlyRegisteredTourist() {
        bytes32 touristIdHash = addressToTouristId[msg.sender];
        require(touristIdHash != bytes32(0), "Tourist not registered");
        require(tourists[touristIdHash].isActive, "Tourist account inactive");
        require(!revokedTouristIds[touristIdHash], "Tourist ID revoked");
        _;
    }
    
    modifier validTouristId(bytes32 _touristIdHash) {
        require(_touristIdHash != bytes32(0), "Invalid tourist ID hash");
        require(usedTouristIds[_touristIdHash], "Tourist ID does not exist");
        require(!revokedTouristIds[_touristIdHash], "Tourist ID revoked");
        _;
    }
    
    constructor() {
        owner = msg.sender;
        isIssuer[msg.sender] = true;
    }
    
    /**
     * @dev Add or remove issuer addresses
     * @param _issuer Address to add/remove as issuer
     * @param _status true to add, false to remove
     */
    function setIssuer(address _issuer, bool _status) external onlyOwner {
        isIssuer[_issuer] = _status;
    }
    
    /**
     * @dev Register a new tourist and generate unique hash ID
     * @param _touristAddress Tourist's wallet address
     * @param _name Tourist's full name (for event logging)
     * @param _nationality Tourist's nationality (for event logging)
     * @param _passportHash Hashed passport number for privacy
     * @param _arrivalDate Arrival timestamp
     * @param _departureDate Departure timestamp
     * @return touristIdHash The unique tourist ID hash generated
     */
    function registerTourist(
        address _touristAddress,
        string memory _name,
        string memory _nationality,
        string memory _passportHash,
        uint256 _arrivalDate,
        uint256 _departureDate
    ) external onlyIssuer returns (bytes32) {
        require(_touristAddress != address(0), "Invalid tourist address");
        require(addressToTouristId[_touristAddress] == bytes32(0), "Address already registered");
        require(passportToTouristId[_passportHash] == bytes32(0), "Passport already registered");
        require(_arrivalDate < _departureDate, "Invalid dates");
        require(_arrivalDate > block.timestamp - 86400, "Arrival date too far in past"); // Max 1 day old
        
        // Generate unique tourist ID hash
        bytes32 touristIdHash = keccak256(abi.encodePacked(
            _touristAddress,
            _passportHash,
            _arrivalDate,
            _departureDate,
            block.timestamp,
            totalTourists
        ));
        
        // Ensure uniqueness
        require(!usedTouristIds[touristIdHash], "Tourist ID hash collision");
        
        tourists[touristIdHash] = Tourist({
            touristIdHash: touristIdHash,
            touristAddress: _touristAddress,
            arrivalDate: _arrivalDate,
            departureDate: _departureDate,
            issuer: msg.sender,
            isActive: true,
            visitedLocations: new string[](0),
            registrationTime: block.timestamp,
            safetyScore: 100, // Start with perfect safety score
            emergencyFlag: false,
            lastKnownLocation: "",
            lastLocationUpdate: 0
        });
        
        addressToTouristId[_touristAddress] = touristIdHash;
        passportToTouristId[_passportHash] = touristIdHash;
        usedTouristIds[touristIdHash] = true;
        totalTourists++;
        
        emit TouristRegistered(
            touristIdHash, 
            _touristAddress, 
            msg.sender,
            _arrivalDate,
            _departureDate,
            _passportHash
        );
        
        return touristIdHash;
    }
    
    /**
     * @dev Revoke a tourist ID
     * @param _touristIdHash Tourist ID hash to revoke
     * @param _reason Reason for revocation
     */
    function revokeTouristId(bytes32 _touristIdHash, string memory _reason) 
        external 
        onlyIssuer 
        validTouristId(_touristIdHash) 
    {
        revokedTouristIds[_touristIdHash] = true;
        tourists[_touristIdHash].isActive = false;
        
        emit TouristRevoked(_touristIdHash, msg.sender, _reason);
    }
    
    /**
     * @dev Generate OTP for tourist login
     * @param _touristIdHash Tourist ID hash
     * @return otpHash The OTP hash for verification
     */
    function generateOTP(bytes32 _touristIdHash) 
        external 
        validTouristId(_touristIdHash) 
        returns (bytes32) 
    {
        require(tourists[_touristIdHash].touristAddress == msg.sender, "Only tourist can generate OTP");
        
        // Generate OTP hash (valid for 1 hour)
        bytes32 otpHash = keccak256(abi.encodePacked(
            _touristIdHash,
            block.timestamp,
            block.prevrandao,
            msg.sender
        ));
        
        otpExpiry[_touristIdHash] = block.timestamp + 3600; // 1 hour expiry
        
        emit OTPGenerated(_touristIdHash, otpExpiry[_touristIdHash]);
        
        return otpHash;
    }
    
    /**
     * @dev Verify OTP and log in tourist
     * @param _touristIdHash Tourist ID hash
     * @param _otpHash OTP hash to verify
     * @return success True if OTP is valid
     */
    function verifyOTPAndLogin(bytes32 _touristIdHash, bytes32 _otpHash) 
        external 
        validTouristId(_touristIdHash) 
        returns (bool) 
    {
        require(tourists[_touristIdHash].touristAddress == msg.sender, "Only tourist can login");
        require(otpExpiry[_touristIdHash] > block.timestamp, "OTP expired");
        
        // Verify OTP (simplified - in production, use proper OTP verification)
        bytes32 expectedOTP = keccak256(abi.encodePacked(
            _touristIdHash,
            block.timestamp - (block.timestamp % 3600), // Round to hour
            block.prevrandao,
            msg.sender
        ));
        
        if (expectedOTP == _otpHash) {
            emit TouristLoggedIn(_touristIdHash, msg.sender, block.timestamp);
            return true;
        }
        
        return false;
    }
    
    /**
     * @dev Add visited location
     * @param _location Location name
     */
    function addVisitedLocation(string memory _location) 
        external 
        onlyRegisteredTourist 
    {
        bytes32 touristIdHash = addressToTouristId[msg.sender];
        tourists[touristIdHash].visitedLocations.push(_location);
        
        emit LocationVisited(touristIdHash, _location, block.timestamp);
    }
    
    /**
     * @dev Get tourist information by hash
     * @param _touristIdHash Tourist ID hash
     * @return Tourist struct
     */
    function getTouristInfo(bytes32 _touristIdHash) 
        external 
        view 
        validTouristId(_touristIdHash) 
        returns (Tourist memory) 
    {
        return tourists[_touristIdHash];
    }
    
    /**
     * @dev Get tourist information by address
     * @param _touristAddress Tourist's wallet address
     * @return Tourist struct
     */
    function getTouristInfoByAddress(address _touristAddress) 
        external 
        view 
        returns (Tourist memory) 
    {
        bytes32 touristIdHash = addressToTouristId[_touristAddress];
        require(touristIdHash != bytes32(0), "Tourist not registered");
        return tourists[touristIdHash];
    }
    
    /**
     * @dev Check if tourist ID is valid and active
     * @param _touristIdHash Tourist ID hash
     * @return isValid True if valid and active
     */
    function isTouristIdValid(bytes32 _touristIdHash) external view returns (bool) {
        return usedTouristIds[_touristIdHash] && 
               !revokedTouristIds[_touristIdHash] && 
               tourists[_touristIdHash].isActive &&
               block.timestamp <= tourists[_touristIdHash].departureDate;
    }
    
    /**
     * @dev Check if address is registered
     * @param _touristAddress Tourist's wallet address
     * @return isRegistered True if registered
     */
    function isAddressRegistered(address _touristAddress) external view returns (bool) {
        return addressToTouristId[_touristAddress] != bytes32(0);
    }
    
    /**
     * @dev Get tourist ID hash by address
     * @param _touristAddress Tourist's wallet address
     * @return touristIdHash The tourist ID hash
     */
    function getTouristIdByAddress(address _touristAddress) external view returns (bytes32) {
        return addressToTouristId[_touristAddress];
    }
    
    /**
     * @dev Get visited locations
     * @param _touristIdHash Tourist ID hash
     * @return locations Array of visited locations
     */
    function getVisitedLocations(bytes32 _touristIdHash) 
        external 
        view 
        validTouristId(_touristIdHash) 
        returns (string[] memory) 
    {
        return tourists[_touristIdHash].visitedLocations;
    }
    
    /**
     * @dev Update tourist location with coordinates
     * @param _location Location name
     * @param _latitude Latitude coordinate
     * @param _longitude Longitude coordinate
     */
    function updateLocation(string memory _location, uint256 _latitude, uint256 _longitude) 
        external 
        onlyRegisteredTourist 
    {
        bytes32 touristIdHash = addressToTouristId[msg.sender];
        tourists[touristIdHash].lastKnownLocation = _location;
        tourists[touristIdHash].lastLocationUpdate = block.timestamp;
        tourists[touristIdHash].visitedLocations.push(_location);
        
        emit LocationUpdated(touristIdHash, _location, _latitude, _longitude, block.timestamp);
    }
    
    /**
     * @dev Flag tourist for emergency (authorities only)
     * @param _touristIdHash Tourist ID hash
     * @param _reason Reason for flagging
     */
    function flagEmergency(bytes32 _touristIdHash, string memory _reason) 
        external 
        onlyIssuer 
        validTouristId(_touristIdHash) 
    {
        tourists[_touristIdHash].emergencyFlag = true;
        tourists[_touristIdHash].safetyScore = 0; // Set safety score to 0 for emergency
        
        emit EmergencyFlagged(_touristIdHash, msg.sender, _reason, block.timestamp);
    }
    
    /**
     * @dev Update tourist safety score
     * @param _touristIdHash Tourist ID hash
     * @param _newScore New safety score (0-100)
     * @param _reason Reason for score change
     */
    function updateSafetyScore(bytes32 _touristIdHash, uint256 _newScore, string memory _reason) 
        external 
        onlyIssuer 
        validTouristId(_touristIdHash) 
    {
        require(_newScore <= 100, "Safety score cannot exceed 100");
        
        uint256 oldScore = tourists[_touristIdHash].safetyScore;
        tourists[_touristIdHash].safetyScore = _newScore;
        
        emit SafetyScoreUpdated(_touristIdHash, oldScore, _newScore, _reason);
    }
    
    /**
     * @dev Get tourist safety information
     * @param _touristIdHash Tourist ID hash
     * @return safetyScore Current safety score
     * @return emergencyFlag Emergency flag status
     * @return lastKnownLocation Last known location
     * @return lastLocationUpdate Last location update timestamp
     */
    function getSafetyInfo(bytes32 _touristIdHash) 
        external 
        view 
        validTouristId(_touristIdHash) 
        returns (uint256 safetyScore, bool emergencyFlag, string memory lastKnownLocation, uint256 lastLocationUpdate) 
    {
        Tourist memory tourist = tourists[_touristIdHash];
        return (tourist.safetyScore, tourist.emergencyFlag, tourist.lastKnownLocation, tourist.lastLocationUpdate);
    }
    
    /**
     * @dev Check if tourist is in emergency
     * @param _touristIdHash Tourist ID hash
     * @return isEmergency True if tourist is flagged for emergency
     */
    function isInEmergency(bytes32 _touristIdHash) 
        external 
        view 
        validTouristId(_touristIdHash) 
        returns (bool) 
    {
        return tourists[_touristIdHash].emergencyFlag;
    }
    
    /**
     * @dev Get all tourists with emergency flags (for authorities)
     * @return emergencyTourists Array of tourist ID hashes with emergency flags
     */
    function getEmergencyTourists() 
        external 
        view 
        onlyIssuer 
        returns (bytes32[] memory) 
    {
        bytes32[] memory emergencyTourists = new bytes32[](totalTourists);
        uint256 count = 0;
        
        // Note: This is a simplified implementation. In production, you'd want to maintain a separate mapping
        // for emergency tourists to avoid gas-intensive loops
        for (uint256 i = 0; i < totalTourists; i++) {
            // This would need to be implemented with a more efficient data structure
            // For now, returning empty array
        }
        
        return emergencyTourists;
    }
}
