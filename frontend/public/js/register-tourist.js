// Register Tourist client script (integrated Admin page)

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('registerTouristForm');
    const result = document.getElementById('result');
    const simulate = document.getElementById('btnSimulate');
    const btnGetOtp = document.getElementById('btnGetOtp');
    const otpHint = document.getElementById('otpHint');
    let lastTouristId = null;

    function showAlert(type, message) {
        result.innerHTML = `<div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>`;
    }

    if (simulate) {
        simulate.addEventListener('click', () => {
            showAlert('success', 'Simulation: Tourist registered successfully (UI only).');
        });
    }

    if (!form) return;

    if (btnGetOtp) {
        btnGetOtp.addEventListener('click', async () => {
            if (!lastTouristId) {
                showAlert('warning', 'Register a tourist first.');
                return;
            }
            try {
                const res = await fetch(`/api/admin/tourist/${encodeURIComponent(lastTouristId)}/otp`, { method: 'POST' });
                const data = await res.json();
                if (!res.ok || !data.success) throw new Error((data && (data.error || data.message)) || 'OTP failed');
                const otp = data.otp || data.data?.newOTP || data.data?.otp;
                showAlert('success', `Temporary OTP: <code>${otp}</code> (valid for a limited time)`);
                if (otpHint) otpHint.textContent = `OTP generated for ${lastTouristId}`;
            } catch (e) {
                showAlert('danger', e.message || 'Failed to generate OTP');
            }
        });
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        result.innerHTML = '';

        // Check if KYC is verified
        if (!window.kycVerified) {
            showAlert('warning', 'Please verify the KYC document before registering the tourist.');
            return;
        }

        const formData = new FormData(form);
        const payload = Object.fromEntries(formData.entries());
        // enrich with needed fields for backend
        if (!payload.documentType) payload.documentType = 'passport';
        if (!payload.emergencyContact && payload.phone) payload.emergencyContact = payload.phone;

        // Add KYC verification data if available
        if (window.kycVerificationData) {
            payload.kycVerified = true;
            payload.kycData = window.kycVerificationData;
        }

        // Server will verify KYC via Backend and then register on blockchain
        console.log('📝 Submitting registration with payload:', payload);

        try {
            const res = await fetch('/api/admin/register-tourist', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (!res.ok || !data.success) throw new Error((data && (data.error || data.message)) || 'Registration failed');
            const tid = data.touristIdHash || data.data?.touristIdHash;
            const wal = data.walletAddress || data.data?.walletAddress;
            showAlert('success', `Registered successfully!<br/>TouristID: <code>${tid || '-'}</code><br/>Wallet: <code>${wal || '-'}</code><br/><br/><strong>Note:</strong> OTP will be generated when tourist logs in.`);
            lastTouristId = tid;
            if (btnGetOtp) btnGetOtp.disabled = !tid;
            if (otpHint) otpHint.textContent = `Tourist registered successfully. OTP will be generated on login.`;
        } catch (err) {
            showAlert('danger', err.message || 'Failed to register tourist');
        }
    });
});


