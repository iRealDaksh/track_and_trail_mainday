import express from 'express';
import cors from 'cors';
import { initDatabase, verifyKYC, getAllKYCRecords, addKYCRecord } from './database.js';
import { additionalDummyRecords } from './dummy-data.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Initialize database
await initDatabase();

// Routes

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        service: 'KYC Verification Service',
        timestamp: new Date().toISOString()
    });
});

// Verify KYC document
app.post('/api/verify', async (req, res) => {
    try {
        const { document_number, document_type = 'passport' } = req.body;

        if (!document_number) {
            return res.status(400).json({
                success: false,
                error: 'Document number is required'
            });
        }

        const result = await verifyKYC(document_number, document_type);

        if (result.success) {
            res.json(result);
        } else {
            res.status(500).json(result);
        }
    } catch (error) {
        console.error('Verification error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
});

// Get all KYC records (admin endpoint)
app.get('/api/records', async (req, res) => {
    try {
        const records = await getAllKYCRecords();
        res.json({
            success: true,
            records,
            count: records.length
        });
    } catch (error) {
        console.error('Error fetching records:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch KYC records'
        });
    }
});

// Add new KYC record (for testing)
app.post('/api/records', async (req, res) => {
    try {
        const { document_type, document_number, full_name, date_of_birth, nationality, document_expiry } = req.body;

        if (!document_type || !document_number || !full_name || !date_of_birth || !nationality) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields'
            });
        }

        const result = await addKYCRecord({
            document_type,
            document_number,
            full_name,
            date_of_birth,
            nationality,
            document_expiry
        });

        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        console.error('Error adding record:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to add KYC record'
        });
    }
});

// Get dummy data for testing
app.get('/api/dummy-data', (req, res) => {
    const dummyData = [
        // Original 6 entries
        {
            document_type: 'passport',
            document_number: 'A1234567',
            full_name: 'John Smith',
            nationality: 'American'
        },
        {
            document_type: 'passport',
            document_number: 'B9876543',
            full_name: 'Maria Garcia',
            nationality: 'Spanish'
        },
        {
            document_type: 'aadhaar',
            document_number: '123456789012',
            full_name: 'Rajesh Kumar',
            nationality: 'Indian'
        },
        {
            document_type: 'passport',
            document_number: 'C5555555',
            full_name: 'Emily Johnson',
            nationality: 'Canadian'
        },
        {
            document_type: 'aadhaar',
            document_number: '987654321098',
            full_name: 'Priya Sharma',
            nationality: 'Indian'
        },
        {
            document_type: 'passport',
            document_number: 'D7777777',
            full_name: 'Ahmed Hassan',
            nationality: 'Egyptian'
        },
        // 100 additional dummy entries
        {
            document_type: 'passport',
            document_number: 'E1111111',
            full_name: 'Sarah Wilson',
            nationality: 'British'
        },
        {
            document_type: 'passport',
            document_number: 'F2222222',
            full_name: 'Pierre Dubois',
            nationality: 'French'
        },
        {
            document_type: 'passport',
            document_number: 'G3333333',
            full_name: 'Hans Mueller',
            nationality: 'German'
        },
        {
            document_type: 'passport',
            document_number: 'H4444444',
            full_name: 'Giuseppe Rossi',
            nationality: 'Italian'
        },
        {
            document_type: 'passport',
            document_number: 'I5555555',
            full_name: 'Yuki Tanaka',
            nationality: 'Japanese'
        },
        {
            document_type: 'passport',
            document_number: 'J6666666',
            full_name: 'Chen Wei',
            nationality: 'Chinese'
        },
        {
            document_type: 'passport',
            document_number: 'K7777777',
            full_name: 'Kim Min-jun',
            nationality: 'Korean'
        },
        {
            document_type: 'passport',
            document_number: 'L8888888',
            full_name: 'Vladimir Petrov',
            nationality: 'Russian'
        },
        {
            document_type: 'passport',
            document_number: 'M9999999',
            full_name: 'Carlos Rodriguez',
            nationality: 'Mexican'
        },
        {
            document_type: 'passport',
            document_number: 'N0000001',
            full_name: 'Ana Silva',
            nationality: 'Brazilian'
        },
        {
            document_type: 'passport',
            document_number: 'O0000002',
            full_name: 'Mohammed Al-Rashid',
            nationality: 'Saudi Arabian'
        },
        {
            document_type: 'passport',
            document_number: 'P0000003',
            full_name: 'Fatima Al-Zahra',
            nationality: 'Emirati'
        },
        {
            document_type: 'passport',
            document_number: 'Q0000004',
            full_name: 'Omar Hassan',
            nationality: 'Moroccan'
        },
        {
            document_type: 'passport',
            document_number: 'R0000005',
            full_name: 'Aisha Ibrahim',
            nationality: 'Nigerian'
        },
        {
            document_type: 'passport',
            document_number: 'S0000006',
            full_name: 'Kwame Asante',
            nationality: 'Ghanaian'
        },
        {
            document_type: 'passport',
            document_number: 'T0000007',
            full_name: 'Thabo Mbeki',
            nationality: 'South African'
        },
        {
            document_type: 'passport',
            document_number: 'U0000008',
            full_name: 'Isabella Santos',
            nationality: 'Portuguese'
        },
        {
            document_type: 'passport',
            document_number: 'V0000009',
            full_name: 'Erik Johansson',
            nationality: 'Swedish'
        },
        {
            document_type: 'passport',
            document_number: 'W0000010',
            full_name: 'Lars Andersen',
            nationality: 'Norwegian'
        },
        {
            document_type: 'passport',
            document_number: 'X0000011',
            full_name: 'Anna Kowalski',
            nationality: 'Polish'
        },
        {
            document_type: 'passport',
            document_number: 'Y0000012',
            full_name: 'Jan Novak',
            nationality: 'Czech'
        },
        {
            document_type: 'passport',
            document_number: 'Z0000013',
            full_name: 'Peter Kovacs',
            nationality: 'Hungarian'
        },
        {
            document_type: 'passport',
            document_number: 'AA000014',
            full_name: 'Ivan Petrovic',
            nationality: 'Serbian'
        },
        {
            document_type: 'passport',
            document_number: 'BB000015',
            full_name: 'Maria Popescu',
            nationality: 'Romanian'
        },
        {
            document_type: 'passport',
            document_number: 'CC000016',
            full_name: 'Dimitri Ivanov',
            nationality: 'Bulgarian'
        },
        {
            document_type: 'passport',
            document_number: 'DD000017',
            full_name: 'Sofia Papadopoulos',
            nationality: 'Greek'
        },
        {
            document_type: 'passport',
            document_number: 'EE000018',
            full_name: 'Mehmet Yilmaz',
            nationality: 'Turkish'
        },
        {
            document_type: 'passport',
            document_number: 'FF000019',
            full_name: 'Ali Reza',
            nationality: 'Iranian'
        },
        {
            document_type: 'passport',
            document_number: 'GG000020',
            full_name: 'Hassan Al-Mahmoud',
            nationality: 'Iraqi'
        },
        {
            document_type: 'passport',
            document_number: 'HH000021',
            full_name: 'Ahmad Al-Khalil',
            nationality: 'Jordanian'
        },
        {
            document_type: 'passport',
            document_number: 'II000022',
            full_name: 'Nour Al-Din',
            nationality: 'Lebanese'
        },
        {
            document_type: 'passport',
            document_number: 'JJ000023',
            full_name: 'Yusuf Al-Rashid',
            nationality: 'Syrian'
        },
        {
            document_type: 'passport',
            document_number: 'KK000024',
            full_name: 'Khalid Al-Zahra',
            nationality: 'Kuwaiti'
        },
        {
            document_type: 'passport',
            document_number: 'LL000025',
            full_name: 'Abdullah Al-Mansouri',
            nationality: 'Qatari'
        },
        {
            document_type: 'passport',
            document_number: 'MM000026',
            full_name: 'Salman Al-Bahraini',
            nationality: 'Bahraini'
        },
        {
            document_type: 'passport',
            document_number: 'NN000027',
            full_name: 'Omar Al-Omani',
            nationality: 'Omani'
        },
        {
            document_type: 'passport',
            document_number: 'OO000028',
            full_name: 'Ahmed Al-Yemeni',
            nationality: 'Yemeni'
        },
        {
            document_type: 'passport',
            document_number: 'PP000029',
            full_name: 'Hassan Al-Sudani',
            nationality: 'Sudanese'
        },
        {
            document_type: 'passport',
            document_number: 'QQ000030',
            full_name: 'Mohamed Al-Liby',
            nationality: 'Libyan'
        },
        {
            document_type: 'passport',
            document_number: 'RR000031',
            full_name: 'Ali Al-Tunisian',
            nationality: 'Tunisian'
        },
        {
            document_type: 'passport',
            document_number: 'SS000032',
            full_name: 'Youssef Al-Algerian',
            nationality: 'Algerian'
        },
        {
            document_type: 'passport',
            document_number: 'TT000033',
            full_name: 'Karim Al-Mauritanian',
            nationality: 'Mauritanian'
        },
        {
            document_type: 'passport',
            document_number: 'UU000034',
            full_name: 'Ibrahim Al-Malian',
            nationality: 'Malian'
        },
        {
            document_type: 'passport',
            document_number: 'VV000035',
            full_name: 'Amadou Al-Senegalese',
            nationality: 'Senegalese'
        },
        {
            document_type: 'passport',
            document_number: 'WW000036',
            full_name: 'Boubacar Al-Guinean',
            nationality: 'Guinean'
        },
        {
            document_type: 'passport',
            document_number: 'XX000037',
            full_name: 'Moussa Al-Ivorian',
            nationality: 'Ivorian'
        },
        {
            document_type: 'passport',
            document_number: 'YY000038',
            full_name: 'Sekou Al-Burkinabe',
            nationality: 'Burkinabe'
        },
        {
            document_type: 'passport',
            document_number: 'ZZ000039',
            full_name: 'Idrissa Al-Nigerien',
            nationality: 'Nigerien'
        },
        {
            document_type: 'passport',
            document_number: 'AAA00040',
            full_name: 'Mamadou Al-Chadian',
            nationality: 'Chadian'
        },
        {
            document_type: 'passport',
            document_number: 'BBB00041',
            full_name: 'Ousmane Al-Cameroonian',
            nationality: 'Cameroonian'
        },
        {
            document_type: 'passport',
            document_number: 'CCC00042',
            full_name: 'Jean Al-Congolese',
            nationality: 'Congolese'
        },
        {
            document_type: 'passport',
            document_number: 'DDD00043',
            full_name: 'Pierre Al-Central African',
            nationality: 'Central African'
        },
        {
            document_type: 'passport',
            document_number: 'EEE00044',
            full_name: 'Paul Al-Gabonese',
            nationality: 'Gabonese'
        },
        {
            document_type: 'passport',
            document_number: 'FFF00045',
            full_name: 'Jacques Al-Equatorial Guinean',
            nationality: 'Equatorial Guinean'
        },
        {
            document_type: 'passport',
            document_number: 'GGG00046',
            full_name: 'Antoine Al-Sao Tomean',
            nationality: 'Sao Tomean'
        },
        {
            document_type: 'passport',
            document_number: 'HHH00047',
            full_name: 'Francois Al-Angolan',
            nationality: 'Angolan'
        },
        {
            document_type: 'passport',
            document_number: 'III00048',
            full_name: 'Manuel Al-Zambian',
            nationality: 'Zambian'
        },
        {
            document_type: 'passport',
            document_number: 'JJJ00049',
            full_name: 'Jose Al-Zimbabwean',
            nationality: 'Zimbabwean'
        },
        {
            document_type: 'passport',
            document_number: 'KKK00050',
            full_name: 'Pedro Al-Botswanan',
            nationality: 'Botswanan'
        },
        {
            document_type: 'passport',
            document_number: 'LLL00051',
            full_name: 'Carlos Al-Namibian',
            nationality: 'Namibian'
        },
        {
            document_type: 'passport',
            document_number: 'MMM00052',
            full_name: 'Miguel Al-Mozambican',
            nationality: 'Mozambican'
        },
        {
            document_type: 'passport',
            document_number: 'NNN00053',
            full_name: 'Rafael Al-Malagasy',
            nationality: 'Malagasy'
        },
        {
            document_type: 'passport',
            document_number: 'OOO00054',
            full_name: 'Diego Al-Mauritian',
            nationality: 'Mauritian'
        },
        {
            document_type: 'passport',
            document_number: 'PPP00055',
            full_name: 'Sergio Al-Seychellois',
            nationality: 'Seychellois'
        },
        {
            document_type: 'passport',
            document_number: 'QQQ00056',
            full_name: 'Fernando Al-Comorian',
            nationality: 'Comorian'
        },
        {
            document_type: 'passport',
            document_number: 'RRR00057',
            full_name: 'Ricardo Al-Djiboutian',
            nationality: 'Djiboutian'
        },
        {
            document_type: 'passport',
            document_number: 'SSS00058',
            full_name: 'Alberto Al-Eritrean',
            nationality: 'Eritrean'
        },
        {
            document_type: 'passport',
            document_number: 'TTT00059',
            full_name: 'Roberto Al-Ethiopian',
            nationality: 'Ethiopian'
        },
        {
            document_type: 'passport',
            document_number: 'UUU00060',
            full_name: 'Eduardo Al-Somali',
            nationality: 'Somali'
        },
        {
            document_type: 'passport',
            document_number: 'VVV00061',
            full_name: 'Gabriel Al-Kenyan',
            nationality: 'Kenyan'
        },
        {
            document_type: 'passport',
            document_number: 'WWW00062',
            full_name: 'Hector Al-Ugandan',
            nationality: 'Ugandan'
        },
        {
            document_type: 'passport',
            document_number: 'XXX00063',
            full_name: 'Ignacio Al-Tanzanian',
            nationality: 'Tanzanian'
        },
        {
            document_type: 'passport',
            document_number: 'YYY00064',
            full_name: 'Javier Al-Rwandan',
            nationality: 'Rwandan'
        },
        {
            document_type: 'passport',
            document_number: 'ZZZ00065',
            full_name: 'Luis Al-Burundian',
            nationality: 'Burundian'
        },
        {
            document_type: 'passport',
            document_number: 'AAAA0066',
            full_name: 'Marcos Al-Malawian',
            nationality: 'Malawian'
        },
        {
            document_type: 'passport',
            document_number: 'BBBB0067',
            full_name: 'Nicolas Al-Zambian',
            nationality: 'Zambian'
        },
        {
            document_type: 'passport',
            document_number: 'CCCC0068',
            full_name: 'Oscar Al-Zimbabwean',
            nationality: 'Zimbabwean'
        },
        {
            document_type: 'passport',
            document_number: 'DDDD0069',
            full_name: 'Pablo Al-Botswanan',
            nationality: 'Botswanan'
        },
        {
            document_type: 'passport',
            document_number: 'EEEE0070',
            full_name: 'Quentin Al-Namibian',
            nationality: 'Namibian'
        },
        {
            document_type: 'passport',
            document_number: 'FFFF0071',
            full_name: 'Ramon Al-Mozambican',
            nationality: 'Mozambican'
        },
        {
            document_type: 'passport',
            document_number: 'GGGG0072',
            full_name: 'Sebastian Al-Malagasy',
            nationality: 'Malagasy'
        },
        {
            document_type: 'passport',
            document_number: 'HHHH0073',
            full_name: 'Tomas Al-Mauritian',
            nationality: 'Mauritian'
        },
        {
            document_type: 'passport',
            document_number: 'IIII0074',
            full_name: 'Ulises Al-Seychellois',
            nationality: 'Seychellois'
        },
        {
            document_type: 'passport',
            document_number: 'JJJJ0075',
            full_name: 'Victor Al-Comorian',
            nationality: 'Comorian'
        },
        {
            document_type: 'passport',
            document_number: 'KKKK0076',
            full_name: 'Walter Al-Djiboutian',
            nationality: 'Djiboutian'
        },
        {
            document_type: 'passport',
            document_number: 'LLLL0077',
            full_name: 'Xavier Al-Eritrean',
            nationality: 'Eritrean'
        },
        {
            document_type: 'passport',
            document_number: 'MMMM0078',
            full_name: 'Yago Al-Ethiopian',
            nationality: 'Ethiopian'
        },
        {
            document_type: 'passport',
            document_number: 'NNNN0079',
            full_name: 'Zacarias Al-Somali',
            nationality: 'Somali'
        },
        {
            document_type: 'passport',
            document_number: 'OOOO0080',
            full_name: 'Adrian Al-Kenyan',
            nationality: 'Kenyan'
        },
        {
            document_type: 'passport',
            document_number: 'PPPP0081',
            full_name: 'Bruno Al-Ugandan',
            nationality: 'Ugandan'
        },
        {
            document_type: 'passport',
            document_number: 'QQQQ0082',
            full_name: 'Cesar Al-Tanzanian',
            nationality: 'Tanzanian'
        },
        {
            document_type: 'passport',
            document_number: 'RRRR0083',
            full_name: 'Dario Al-Rwandan',
            nationality: 'Rwandan'
        },
        {
            document_type: 'passport',
            document_number: 'SSSS0084',
            full_name: 'Emilio Al-Burundian',
            nationality: 'Burundian'
        },
        {
            document_type: 'passport',
            document_number: 'TTTT0085',
            full_name: 'Fabio Al-Malawian',
            nationality: 'Malawian'
        },
        {
            document_type: 'passport',
            document_number: 'UUUU0086',
            full_name: 'Gonzalo Al-Zambian',
            nationality: 'Zambian'
        },
        {
            document_type: 'passport',
            document_number: 'VVVV0087',
            full_name: 'Hugo Al-Zimbabwean',
            nationality: 'Zimbabwean'
        },
        {
            document_type: 'passport',
            document_number: 'WWWW0088',
            full_name: 'Iker Al-Botswanan',
            nationality: 'Botswanan'
        },
        {
            document_type: 'passport',
            document_number: 'XXXX0089',
            full_name: 'Jorge Al-Namibian',
            nationality: 'Namibian'
        },
        {
            document_type: 'passport',
            document_number: 'YYYY0090',
            full_name: 'Kevin Al-Mozambican',
            nationality: 'Mozambican'
        },
        {
            document_type: 'passport',
            document_number: 'ZZZZ0091',
            full_name: 'Leonardo Al-Malagasy',
            nationality: 'Malagasy'
        },
        {
            document_type: 'passport',
            document_number: 'AAAAA092',
            full_name: 'Mateo Al-Mauritian',
            nationality: 'Mauritian'
        },
        {
            document_type: 'passport',
            document_number: 'BBBBB093',
            full_name: 'Nicolas Al-Seychellois',
            nationality: 'Seychellois'
        },
        {
            document_type: 'passport',
            document_number: 'CCCCC094',
            full_name: 'Omar Al-Comorian',
            nationality: 'Comorian'
        },
        {
            document_type: 'passport',
            document_number: 'DDDDD095',
            full_name: 'Pablo Al-Djiboutian',
            nationality: 'Djiboutian'
        },
        {
            document_type: 'passport',
            document_number: 'EEEEE096',
            full_name: 'Quentin Al-Eritrean',
            nationality: 'Eritrean'
        },
        {
            document_type: 'passport',
            document_number: 'FFFFF097',
            full_name: 'Rafael Al-Ethiopian',
            nationality: 'Ethiopian'
        },
        {
            document_type: 'passport',
            document_number: 'GGGGG098',
            full_name: 'Sergio Al-Somali',
            nationality: 'Somali'
        },
        {
            document_type: 'passport',
            document_number: 'HHHHH099',
            full_name: 'Tomas Al-Kenyan',
            nationality: 'Kenyan'
        },
        {
            document_type: 'passport',
            document_number: 'IIIII100',
            full_name: 'Ulises Al-Ugandan',
            nationality: 'Ugandan'
        },
        {
            document_type: 'passport',
            document_number: 'JJJJJ101',
            full_name: 'Victor Al-Tanzanian',
            nationality: 'Tanzanian'
        },
        {
            document_type: 'passport',
            document_number: 'KKKKK102',
            full_name: 'Walter Al-Rwandan',
            nationality: 'Rwandan'
        },
        {
            document_type: 'passport',
            document_number: 'LLLLL103',
            full_name: 'Xavier Al-Burundian',
            nationality: 'Burundian'
        },
        {
            document_type: 'passport',
            document_number: 'MMMMM104',
            full_name: 'Yago Al-Malawian',
            nationality: 'Malawian'
        },
        {
            document_type: 'passport',
            document_number: 'NNNNN105',
            full_name: 'Zacarias Al-Zambian',
            nationality: 'Zambian'
        }
    ];

    // Convert imported data to match API format
    const additionalData = additionalDummyRecords.map(record => ({
        document_type: 'passport',
        document_number: record.document_number,
        full_name: record.full_name,
        nationality: record.nationality
    }));

    // Combine original data with additional dummy records
    const allDummyData = [...dummyData, ...additionalData];

    res.json({
        success: true,
        message: `Dummy KYC data for testing (${allDummyData.length} total entries)`,
        data: allDummyData,
        count: allDummyData.length
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
        success: false,
        error: 'Internal server error'
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint not found'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🔐 KYC Verification Service running on port ${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
    console.log(`🔍 Verify endpoint: http://localhost:${PORT}/api/verify`);
    console.log(`📋 Records endpoint: http://localhost:${PORT}/api/records`);
    console.log(`🧪 Dummy data: http://localhost:${PORT}/api/dummy-data`);
});
