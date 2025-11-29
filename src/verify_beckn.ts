import { BecknClient } from './lib/becknClient.js';
import { WebhookManager } from './lib/webhookManager.js';
import { v4 as uuidv4 } from 'uuid';
import axios from 'axios';



async function verifyBecknFlow() {
    console.log('Starting Beckn Flow Verification...');

    // 1. Setup
    const client = new BecknClient({
        bppUri: 'http://mock-bpp',
        bapId: 'mock-bap',
        bapUri: 'http://mock-bap-uri',
        privateKey: 'mock-private-key', // In real test, use valid key or mock signer
        publicKey: 'mock-public-key',
        uniqueKeyId: 'key1'
    });

    // Mock createAuthorizationHeader to avoid sodium errors with invalid key
    client['createAuthorizationHeader'] = async () => 'MockSignature';

    const webhookManager = WebhookManager.getInstance();

    // 2. Simulate Sending Request
    const context = {
        domain: 'mobility',
        action: 'search',
        message_id: uuidv4(),
        transaction_id: uuidv4(),
        // ... other fields
    };
    const message = { intent: {} };

    // Mock axios response
    mockedAxios.post.mockResolvedValue({ data: { message: { ack: { status: 'ACK' } } } });

    console.log(`Sending request with message_id: ${context.message_id}`);

    // We need to mock axios.post implementation to NOT actually send network request
    // but we want to verify it was called.
    // Since we are running this with tsx, we might not have jest global.
    // So we'll just monkey patch axios.post if jest is not available.
}

// Simple monkey patch for axios since we are running with tsx
axios.post = async (url, data, config) => {
    console.log(`[Mock] POST ${url}`);
    return { data: { message: { ack: { status: 'ACK' } } } };
};

async function run() {
    const client = new BecknClient({
        bppUri: 'http://mock-bpp',
        bapId: 'mock-bap',
        bapUri: 'http://mock-bap-uri',
        privateKey: 'mock-private-key',
        publicKey: 'mock-public-key',
        uniqueKeyId: 'key1'
    });

    // Mock signer to avoid libsodium error with bad key
    client['createAuthorizationHeader'] = async () => 'MockSignature';

    const webhookManager = WebhookManager.getInstance();
    const messageId = uuidv4();

    console.log(`[1] Sending request (message_id: ${messageId})...`);

    // Start waiting for response asynchronously
    const waitPromise = webhookManager.waitForResponse(messageId, 5000);

    // Simulate sending request (mocked axios)
    await client.sendRequest('search', { context: { message_id: messageId }, message: {} });

    console.log('[2] Request sent. Simulating incoming webhook after 1s...');

    // Simulate incoming webhook after delay
    setTimeout(() => {
        console.log('[3] Simulating incoming webhook...');
        webhookManager.handleCallback('on_search', {
            context: { message_id: messageId, action: 'on_search' },
            message: { catalog: { providers: [] } }
        });
    }, 1000);

    try {
        const response = await waitPromise;
        console.log('[4] Response received:', JSON.stringify(response));
        if (response.context.message_id === messageId) {
            console.log('SUCCESS: Response matched message_id');
        } else {
            console.error('FAILURE: ID mismatch');
        }
    } catch (error) {
        console.error('FAILURE: Timeout or error:', error);
    }
}

run().catch(console.error);
