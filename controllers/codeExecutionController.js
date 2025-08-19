// const axios = require('axios');
// const { Project } = require('../models');

// // Judge0 API configuration (free public instance)
// const JUDGE0_API_URL = 'https://judge0-ce.p.rapidapi.com';

// // Language mapping for Judge0
// const LANGUAGE_IDS = {
//     'python': 71,    // Python 3.8.1
//     'java': 62,      // Java 13.0.1  
//     'cpp': 54        // C++ 17 GCC 9.2.0
// };

// // Execute code
// const executeCode = async (req, res) => {
//     try {
//         const { code, language, input = '', projectId } = req.body;
        
//         if (!code || !language) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Code and language are required'
//             });
//         }
        
//         const languageId = LANGUAGE_IDS[language.toLowerCase()];
//         if (!languageId) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Supported languages: python, java, cpp'
//             });
//         }
        
//         console.log(`🚀 Executing ${language} code...`);
        
//         // Submit to Judge0
//         const response = await axios.post(
//             `${JUDGE0_API_URL}/submissions`,
//             {
//                 source_code: code,
//                 language_id: languageId,
//                 stdin: input,
//                 cpu_time_limit: 10,
//                 memory_limit: 128000,
//                 wall_time_limit: 15
//             },
//             {
//                 headers: {
//                     'Content-Type': 'application/json',
//                     'X-RapidAPI-Key': process.env.JUDGE0_API_KEY || 'demo-key',
//                     'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com'
//                 },
//                 params: {
//                     base64_encoded: false,
//                     wait: true,
//                     fields: 'status,stdout,stderr,time,memory,compile_output'
//                 }
//             }
//         );
        
//         const result = response.data;
        
//         const executionResult = {
//             status: getStatusText(result.status?.id),
//             output: result.stdout || '',
//             error: result.stderr || result.compile_output || '',
//             executionTime: result.time ? parseFloat(result.time) * 1000 : null,
//             memoryUsage: result.memory || null
//         };
        
//         // Update project stats if provided
//         if (projectId) {
//             try {
//                 await Project.findByIdAndUpdate(projectId, {
//                     'lastRun.output': executionResult.output,
//                     'lastRun.status': executionResult.status,
//                     'lastRun.executionTime': executionResult.executionTime,
//                     'lastRun.runAt': new Date(),
//                     $inc: { 'stats.runs': 1 }
//                 });
//                 console.log(`📊 Updated stats for project ${projectId}`);
//             } catch (error) {
//                 console.log('⚠️  Stats update failed:', error.message);
//             }
//         }
        
//         res.json({
//             success: true,
//             message: 'Code executed successfully',
//             data: executionResult
//         });
        
//     } catch (error) {
//         console.error('❌ Execution error:', error.message);
        
//         if (error.response?.status === 429) {
//             return res.status(429).json({
//                 success: false,
//                 message: 'Too many requests. Please try again in a moment.'
//             });
//         }
        
//         res.status(500).json({
//             success: false,
//             message: 'Code execution failed',
//             error: error.message
//         });
//     }
// };

// // Test code with multiple test cases (LeetCode-style)
// const testCode = async (req, res) => {
//     try {
//         const { code, language, testCases } = req.body;
        
//         if (!code || !language || !Array.isArray(testCases)) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Code, language, and testCases array required'
//             });
//         }
        
//         const languageId = LANGUAGE_IDS[language.toLowerCase()];
//         if (!languageId) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Unsupported language'
//             });
//         }
        
//         console.log(`🧪 Testing ${language} code with ${testCases.length} test cases...`);
        
//         const results = [];
        
//         for (let i = 0; i < testCases.length; i++) {
//             const testCase = testCases[i];
            
//             try {
//                 const response = await axios.post(
//                     `${JUDGE0_API_URL}/submissions`,
//                     {
//                         source_code: code,
//                         language_id: languageId,
//                         stdin: testCase.input || '',
//                         cpu_time_limit: 10,
//                         memory_limit: 128000
//                     },
//                     {
//                         headers: {
//                             'Content-Type': 'application/json',
//                             'X-RapidAPI-Key': process.env.JUDGE0_API_KEY || 'demo-key',
//                             'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com'
//                         },
//                         params: {
//                             base64_encoded: false,
//                             wait: true,
//                             fields: 'status,stdout,stderr,time'
//                         }
//                     }
//                 );
                
//                 const result = response.data;
//                 const actualOutput = (result.stdout || '').trim();
//                 const expectedOutput = (testCase.expectedOutput || '').trim();
                
//                 results.push({
//                     testCase: i + 1,
//                     input: testCase.input,
//                     expectedOutput: expectedOutput,
//                     actualOutput: actualOutput,
//                     passed: actualOutput === expectedOutput,
//                     status: getStatusText(result.status?.id),
//                     executionTime: result.time ? parseFloat(result.time) * 1000 : null
//                 });
                
//             } catch (error) {
//                 results.push({
//                     testCase: i + 1,
//                     input: testCase.input,
//                     expectedOutput: testCase.expectedOutput,
//                     actualOutput: '',
//                     passed: false,
//                     status: 'Error',
//                     error: error.message
//                 });
//             }
            
//             // Small delay between requests
//             await new Promise(resolve => setTimeout(resolve, 100));
//         }
        
//         const passed = results.filter(r => r.passed).length;
//         const total = results.length;
        
//         res.json({
//             success: true,
//             message: `${passed}/${total} test cases passed`,
//             data: {
//                 results,
//                 summary: {
//                     total,
//                     passed,
//                     failed: total - passed,
//                     passRate: total > 0 ? ((passed / total) * 100).toFixed(1) : 0
//                 }
//             }
//         });
        
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: 'Testing failed',
//             error: error.message
//         });
//     }
// };

// // Get supported languages
// const getSupportedLanguages = (req, res) => {
//     res.json({
//         success: true,
//         data: {
//             languages: [
//                 { name: 'Python', id: 'python', version: '3.8.1' },
//                 { name: 'Java', id: 'java', version: '13.0.1' },
//                 { name: 'C++', id: 'cpp', version: 'GCC 9.2.0' }
//             ]
//         }
//     });
// };

// // Helper function
// function getStatusText(statusId) {
//     const statusMap = {
//         1: 'In Queue',
//         2: 'Processing', 
//         3: 'Accepted',
//         4: 'Wrong Answer',
//         5: 'Time Limit Exceeded',
//         6: 'Compilation Error',
//         7: 'Runtime Error',
//         8: 'Runtime Error',
//         9: 'Runtime Error',
//         10: 'Runtime Error',
//         11: 'Runtime Error',
//         12: 'Runtime Error',
//         13: 'Internal Error'
//     };
//     return statusMap[statusId] || 'Unknown';
// }

// module.exports = {
//     executeCode,
//     testCode,
//     getSupportedLanguages
// };

const axios = require('axios');
const { Project } = require('../models');

// Use Judge0's free public instance (no API key required)
const JUDGE0_API_URL = 'https://ce.judge0.com';

// Language mapping for Judge0
const LANGUAGE_IDS = {
    'python': 71,    // Python 3.8.1
    'java': 62,      // Java 13.0.1  
    'cpp': 54        // C++ 17 GCC 9.2.0
};

// Execute code
const executeCode = async (req, res) => {
    try {
        const { code, language, input = '', projectId } = req.body;
        
        if (!code || !language) {
            return res.status(400).json({
                success: false,
                message: 'Code and language are required'
            });
        }
        
        const languageId = LANGUAGE_IDS[language.toLowerCase()];
        if (!languageId) {
            return res.status(400).json({
                success: false,
                message: 'Supported languages: python, java, cpp'
            });
        }
        
        console.log(`🚀 Executing ${language} code...`);
        
        // Submit to Judge0 public API
        const response = await axios.post(
            `${JUDGE0_API_URL}/submissions`,
            {
                source_code: code,
                language_id: languageId,
                stdin: input,
                cpu_time_limit: 10,
                memory_limit: 128000,
                wall_time_limit: 15
            },
            {
                headers: {
                    'Content-Type': 'application/json'
                    // No API key headers needed for public instance
                },
                params: {
                    base64_encoded: false,
                    wait: true,
                    fields: 'status,stdout,stderr,time,memory,compile_output'
                }
            }
        );
        
        const result = response.data;
        
        const executionResult = {
            status: getStatusText(result.status?.id),
            output: result.stdout || '',
            error: result.stderr || result.compile_output || '',
            executionTime: result.time ? parseFloat(result.time) * 1000 : null,
            memoryUsage: result.memory || null
        };
        
        // Update project stats if provided
        if (projectId) {
            try {
                await Project.findByIdAndUpdate(projectId, {
                    'lastRun.output': executionResult.output,
                    'lastRun.status': executionResult.status,
                    'lastRun.executionTime': executionResult.executionTime,
                    'lastRun.runAt': new Date(),
                    $inc: { 'stats.runs': 1 }
                });
                console.log(`📊 Updated stats for project ${projectId}`);
            } catch (error) {
                console.log('⚠️  Stats update failed:', error.message);
            }
        }
        
        res.json({
            success: true,
            message: 'Code executed successfully',
            data: executionResult
        });
        
    } catch (error) {
        console.error('❌ Execution error:', error.message);
        
        if (error.response?.status === 429) {
            return res.status(429).json({
                success: false,
                message: 'Too many requests. Please try again in a moment.'
            });
        }
        
        res.status(500).json({
            success: false,
            message: 'Code execution failed',
            error: error.message
        });
    }
};

// Test code with multiple test cases (LeetCode-style)
const testCode = async (req, res) => {
    try {
        const { code, language, testCases } = req.body;
        
        if (!code || !language || !Array.isArray(testCases)) {
            return res.status(400).json({
                success: false,
                message: 'Code, language, and testCases array required'
            });
        }
        
        const languageId = LANGUAGE_IDS[language.toLowerCase()];
        if (!languageId) {
            return res.status(400).json({
                success: false,
                message: 'Unsupported language'
            });
        }
        
        console.log(`🧪 Testing ${language} code with ${testCases.length} test cases...`);
        
        const results = [];
        
        for (let i = 0; i < testCases.length; i++) {
            const testCase = testCases[i];
            
            try {
                const response = await axios.post(
                    `${JUDGE0_API_URL}/submissions`,
                    {
                        source_code: code,
                        language_id: languageId,
                        stdin: testCase.input || '',
                        cpu_time_limit: 10,
                        memory_limit: 128000
                    },
                    {
                        headers: {
                            'Content-Type': 'application/json'
                            // No API key headers needed
                        },
                        params: {
                            base64_encoded: false,
                            wait: true,
                            fields: 'status,stdout,stderr,time'
                        }
                    }
                );
                
                const result = response.data;
                const actualOutput = (result.stdout || '').trim();
                const expectedOutput = (testCase.expectedOutput || '').trim();
                
                results.push({
                    testCase: i + 1,
                    input: testCase.input,
                    expectedOutput: expectedOutput,
                    actualOutput: actualOutput,
                    passed: actualOutput === expectedOutput,
                    status: getStatusText(result.status?.id),
                    executionTime: result.time ? parseFloat(result.time) * 1000 : null
                });
                
            } catch (error) {
                results.push({
                    testCase: i + 1,
                    input: testCase.input,
                    expectedOutput: testCase.expectedOutput,
                    actualOutput: '',
                    passed: false,
                    status: 'Error',
                    error: error.message
                });
            }
            
            // Small delay between requests to avoid rate limiting
            await new Promise(resolve => setTimeout(resolve, 200));
        }
        
        const passed = results.filter(r => r.passed).length;
        const total = results.length;
        
        res.json({
            success: true,
            message: `${passed}/${total} test cases passed`,
            data: {
                results,
                summary: {
                    total,
                    passed,
                    failed: total - passed,
                    passRate: total > 0 ? ((passed / total) * 100).toFixed(1) : 0
                }
            }
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Testing failed',
            error: error.message
        });
    }
};

// Get supported languages
const getSupportedLanguages = (req, res) => {
    res.json({
        success: true,
        data: {
            languages: [
                { name: 'Python', id: 'python', version: '3.8.1' },
                { name: 'Java', id: 'java', version: '13.0.1' },
                { name: 'C++', id: 'cpp', version: 'GCC 9.2.0' }
            ]
        }
    });
};

// Helper function
function getStatusText(statusId) {
    const statusMap = {
        1: 'In Queue',
        2: 'Processing', 
        3: 'Accepted',
        4: 'Wrong Answer',
        5: 'Time Limit Exceeded',
        6: 'Compilation Error',
        7: 'Runtime Error',
        8: 'Runtime Error',
        9: 'Runtime Error',
        10: 'Runtime Error',
        11: 'Runtime Error',
        12: 'Runtime Error',
        13: 'Internal Error'
    };
    return statusMap[statusId] || 'Unknown';
}

module.exports = {
    executeCode,
    testCode,
    getSupportedLanguages
};

