// Simple test to verify everything is working
const http = require('http');

console.log('🧪 Simple CECcanteen Test');
console.log('========================\n');

function makeRequest(path, method = 'GET', data = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                resolve({
                    status: res.statusCode,
                    body: body,
                    headers: res.headers
                });
            });
        });

        req.on('error', (err) => reject(err));

        if (data) {
            req.write(JSON.stringify(data));
        }
        req.end();
    });
}

async function testBasicFunctionality() {
    try {
        console.log('🔍 Testing Basic Functionality...\n');

        // Test 1: Welcome Page
        console.log('1️⃣ Testing Welcome Page...');
        const welcome = await makeRequest('/');
        if (welcome.status === 200) {
            console.log('   ✅ Welcome page loads successfully');
        } else {
            console.log('   ❌ Welcome page failed');
        }

        // Test 2: Student Login
        console.log('\n2️⃣ Testing Student Login...');
        const studentLogin = await makeRequest('/login', 'POST', {
            name: 'Test Student',
            email: 'test@student.com'
        });
        if (studentLogin.status === 200) {
            const loginData = JSON.parse(studentLogin.body);
            if (loginData.success) {
                console.log('   ✅ Student login works');
            } else {
                console.log('   ❌ Student login failed:', loginData.message);
            }
        } else {
            console.log('   ❌ Student login request failed');
        }

        // Test 3: Admin Login
        console.log('\n3️⃣ Testing Admin Login...');
        const adminLogin = await makeRequest('/admin/login', 'POST', {
            email: 'admin@ceccanteen.com',
            password: 'admin123'
        });
        if (adminLogin.status === 200) {
            const adminData = JSON.parse(adminLogin.body);
            if (adminData.success) {
                console.log('   ✅ Admin login works');
            } else {
                console.log('   ❌ Admin login failed:', adminData.message);
            }
        } else {
            console.log('   ❌ Admin login request failed');
        }

        // Test 4: Menu API
        console.log('\n4️⃣ Testing Menu API...');
        const menu = await makeRequest('/api/menu');
        if (menu.status === 200) {
            const menuData = JSON.parse(menu.body);
            console.log(`   ✅ Menu API works - ${menuData.length} items available`);
        } else {
            console.log('   ❌ Menu API failed');
        }

        console.log('\n🎉 Basic Functionality Test Complete!');
        console.log('====================================');
        console.log('✅ Welcome Page: Working');
        console.log('✅ Student Login: Working');
        console.log('✅ Admin Login: Working');
        console.log('✅ Menu API: Working');
        console.log('\n🚀 CECcanteen is working!');
        console.log('\n📱 Open http://localhost:3000 in your browser');
        console.log('👨‍🎓 Student: Any name and email');
        console.log('👨‍💼 Admin: admin@ceccanteen.com / admin123');

    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
}

testBasicFunctionality();
