/**
 * Direct Stripe Payment Test
 * Test the Stripe integration directly without Open Banking consent flow
 */

// Simulate API call to create-live-payment endpoint
async function testStripePayment() {
    console.log('STRIPE INTEGRATION TEST');
    console.log('======================');
    
    const testPayment = {
        sovrAmount: 125,  // 125 SOVR = $100 USD with corrected tokenomics
        customerEmail: 'test@sovrpay.com',
        customerName: 'Test Customer',
        description: 'SOVR Direct Payment Test'
    };
    
    console.log('Test Payment Request:');
    console.log(JSON.stringify(testPayment, null, 2));
    
    try {
        console.log('\nMaking API call to /api/create-live-payment...');
        
        const response = await fetch('http://localhost:3000/api/create-live-payment', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(testPayment)
        });
        
        const result = await response.json();
        
        console.log('\nAPI Response:');
        console.log('Status:', response.status);
        console.log('Data:', JSON.stringify(result, null, 2));
        
        if (result.paymentIntent) {
            console.log('\nSTRIPE INTEGRATION SUCCESS:');
            console.log('- Payment Intent Created:', result.paymentIntent.id);
            console.log('- Client Secret Available:', !!result.paymentIntent.client_secret);
            console.log('- SOVR Conversion Working:', result.conversion ? 'YES' : 'NO');
            
            if (result.conversion) {
                console.log('\nTokenomics Verification:');
                console.log(`${result.conversion.sovrAmount} SOVR = $${result.conversion.usdAmount} USD`);
                console.log(`Rate: 1 SOVR = $${result.conversion.exchangeRate} USD`);
                console.log(`Expected: 1 SOVR = $0.80 USD`);
                console.log(`Correct: ${result.conversion.exchangeRate === 0.8 ? 'YES' : 'NO'}`);
            }
            
            console.log('\nREADY FOR CARD INPUT');
            console.log('Frontend can now collect card details and confirm payment');
            
        } else {
            console.log('ERROR: No payment intent created');
            console.log('Error:', result.error || 'Unknown error');
        }
        
    } catch (error) {
        console.log('\nAPI CALL FAILED:');
        console.log('Error:', error.message);
        console.log('\nCheck that the dev server is running on localhost:3000');
    }
}

// Show the complete workflow
console.log('SOVR STRIPE WORKFLOW TEST');
console.log('========================\n');

console.log('WORKFLOW:');
console.log('1. User enters SOVR amount (125 SOVR)');
console.log('2. System converts to USD ($100.00)'); 
console.log('3. API creates Stripe payment intent');
console.log('4. Frontend shows card input form');
console.log('5. User enters card details');
console.log('6. Stripe processes live payment');
console.log('7. Money appears in your Stripe account\n');

console.log('BYPASSING CONSENT FLOW - Direct to Stripe payment\n');

// Run the test
testStripePayment();
