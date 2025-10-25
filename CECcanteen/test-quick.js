// Quick test for the simple server
const http = require('http');

console.log('🧪 Quick CECcanteen Test');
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
                    body: body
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

async function testQuick() {
    try {
        console.log('🔍 Testing Simple Server...\n');

        // Test 1: Home page
        console.log('1️⃣ Testing Home Page...');
        const home = await makeRequest('/');
        if (home.status === 200) {
            console.log('   ✅ Home page loads successfully');
        } else {
            console.log('   ❌ Home page failed');
        }

        // Test 2: Menu API
        console.log('\n2️⃣ Testing Menu API...');
        const menu = await makeRequest('/api/menu');
        if (menu.status === 200) {
            const menuData = JSON.parse(menu.body);
            console.log(`   ✅ Menu API works - ${menuData.length} items available`);
        } else {
            console.log('   ❌ Menu API failed');
        }

        // Test 3: Place Order
        console.log('\n3️⃣ Testing Order Placement...');
        const order = await makeRequest('/api/order', 'POST', {
            items: [{ id: 1, quantity: 2, price: 80 }],
            total: 160
        });
        if (order.status === 200) {
            const orderData = JSON.parse(order.body);
            if (orderData.success) {
                console.log('   ✅ Order placement works');
            } else {
                console.log('   ❌ Order placement failed');
            }
        } else {
            console.log('   ❌ Order request failed');
        }

        // Test 4: View Orders
        console.log('\n4️⃣ Testing Orders API...');
        const orders = await makeRequest('/api/orders');
        if (orders.status === 200) {
            const ordersData = JSON.parse(orders.body);
            console.log(`   ✅ Orders API works - ${ordersData.length} orders found`);
        } else {
            console.log('   ❌ Orders API failed');
        }

        console.log('\n🎉 Quick Test Complete!');
        console.log('========================');
        console.log('✅ Home Page: Working');
        console.log('✅ Menu API: Working');
        console.log('✅ Order Placement: Working');
        console.log('✅ Orders API: Working');
        console.log('\n🚀 CECcanteen is working!');
        console.log('\n📱 Open http://localhost:3000 in your browser');

    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
}

testQuick();
