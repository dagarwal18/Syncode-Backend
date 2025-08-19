const https = require('https');  // ✅ Fixed: use 'https' not 'http'

const options = {
    method: 'GET',
    hostname: 'judge0-ce.p.rapidapi.com',
    port: null,
    path: '/about',
    headers: {
        'x-rapidapi-key': 'bb7b6beb18msh4bef96087ef6ec6p19f2b0jsnce361e80cbd5',
        'x-rapidapi-host': 'judge0-ce.p.rapidapi.com'
    }
};

const req = https.request(options, function (res) {
    const chunks = [];

    res.on('data', function (chunk) {
        chunks.push(chunk);
    });

    res.on('end', function () {
        const body = Buffer.concat(chunks);
        console.log(body.toString());
    });
});

req.on('error', function(error) {
    console.error('Request failed:', error.message);
});

req.end();
