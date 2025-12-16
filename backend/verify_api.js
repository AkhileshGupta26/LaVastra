
const BASE_URL = 'http://localhost:5000/api';

async function testApi() {
    console.log('🚀 Starting API Verification...');

    // --- 1. Register User ---
    console.log('\n🔹 1. Register User');
    const userUser = {
        name: "Akhil Test",
        email: `akhil_${Date.now()}@test.com`, // Unique email
        password: "123456",
        role: "USER"
    };

    let res = await fetch(`${BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userUser)
    });
    let data = await res.json();
    console.log('Status:', res.status);
    console.log('Response:', data);
    if (res.status !== 201 && res.status !== 200) console.warn('⚠️ Register User failed or already exists');


    // --- 2. Register Designer ---
    console.log('\n🔹 2. Register Designer');
    const userDesigner = {
        name: "Royal Designer Test",
        email: `designer_${Date.now()}@test.com`, // Unique email
        password: "123456",
        role: "DESIGNER"
    };

    res = await fetch(`${BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userDesigner)
    });
    data = await res.json();
    console.log('Status:', res.status);
    console.log('Response:', data);
    if (res.status !== 201 && res.status !== 200) console.warn('⚠️ Register Designer failed');


    // --- 3. Login Designer ---
    console.log('\n🔹 3. Login Designer');
    res = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userDesigner.email, password: userDesigner.password })
    });
    const designerLoginData = await res.json();
    console.log('Status:', res.status);
    if (!designerLoginData.token) {
        console.error('❌ Designer Login failed: No token');
        return;
    }
    const designerToken = designerLoginData.token;
    const designerId = designerLoginData.user._id;
    console.log('✅ Designer Logged in. Token:', designerToken.substring(0, 20) + '...');


    // --- 4. Create Design (Designer) ---
    console.log('\n🔹 4. Create Design');
    const designData = {
        title: "Luxury Bridal Lehenga",
        price: 95000,
        images: ["https://dummyimage.com/lehenga.jpg"],
        isPremium: true
    };

    res = await fetch(`${BASE_URL}/designs`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${designerToken}`
        },
        body: JSON.stringify(designData)
    });
    const designRes = await res.json();
    console.log('Status:', res.status);
    console.log('Response:', designRes);
    if (res.status !== 201 && res.status !== 200) console.warn('⚠️ Create Design failed');
    const designId = designRes._id;


    // --- 5. Get All Designs ---
    console.log('\n🔹 5. Get All Designs');
    res = await fetch(`${BASE_URL}/designs`);
    const allDesigns = await res.json();
    console.log('Status:', res.status);
    console.log(`Found ${allDesigns.length} designs`);
    if (allDesigns.length > 0) {
        console.log('Sample design:', allDesigns[0].title);
    }


    // --- 6. Login User (to place order) ---
    console.log('\n🔹 6. Login User');
    res = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userUser.email, password: userUser.password })
    });
    const userLoginData = await res.json();
    const userToken = userLoginData.token;
    console.log('✅ User Logged in');


    // --- 7. Place Order (User) ---
    console.log('\n🔹 7. Place Order');
    if (!designId) {
        console.warn('⚠️ Skipping Order test because Design creation failed');
    } else {
        const orderData = {
            designerId: designerId,
            designId: designId,
            message: "Ivory color, heavy embroidery, delivery in 30 days"
        };

        res = await fetch(`${BASE_URL}/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${userToken}`
            },
            body: JSON.stringify(orderData)
        });
        const orderRes = await res.json();
        console.log('Status:', res.status);
        console.log('Response:', orderRes);
    }


    // --- 8. Designer View Orders ---
    console.log('\n🔹 8. Designer View Orders');
    res = await fetch(`${BASE_URL}/orders/designer`, {
        headers: {
            'Authorization': `Bearer ${designerToken}`
        }
    });
    const designerOrders = await res.json();
    console.log('Status:', res.status);
    console.log('Orders found:', designerOrders.length);
    if (designerOrders.length > 0) {
        console.log('Sample Order Message:', designerOrders[0].message);
    }


    // --- 9. Rate Designer ---
    console.log('\n🔹 9. Rate Designer');
    const ratingData = {
        designerId: designerId,
        rating: 5,
        review: "Amazing craftsmanship!"
    };
    res = await fetch(`${BASE_URL}/ratings`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${userToken}`
        },
        body: JSON.stringify(ratingData)
    });
    const ratingRes = await res.json();
    console.log('Status:', res.status);
    console.log('Response:', ratingRes);

    console.log('\n🏁 Verification Complete!');
}

testApi().catch(err => console.error('FATAL ERROR:', err));
