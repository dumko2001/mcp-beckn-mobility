import sodium from 'libsodium-wrappers';

async function generateKeys() {
    await sodium.ready;

    console.log('🔑 Generating Ed25519 Keys for Beckn Registry...');

    const keyPair = sodium.crypto_sign_keypair();
    const privateKey = sodium.to_base64(keyPair.privateKey, sodium.base64_variants.ORIGINAL);
    const publicKey = sodium.to_base64(keyPair.publicKey, sodium.base64_variants.ORIGINAL);

    console.log('\n---------------------------------------------------');
    console.log('📜 REGISTRATION DETAILS');
    console.log('---------------------------------------------------');
    console.log('Submit these details to the Namma Yatri / Beckn Registry:\n');
    console.log(`Subscriber ID (BAP_ID):  mcp-mobility-bap-${Date.now()}`); // Suggested unique ID
    console.log(`Unique Key ID:           key1`);
    console.log(`Public Key:              ${publicKey}`);
    console.log(`Private Key (KEEP SAFE): ${privateKey}`);
    console.log(`Type:                    BAP`);
    console.log(`Domain:                  mobility`);
    console.log(`City:                    std:080`);
    console.log('---------------------------------------------------\n');

    console.log('👉 ACTION: Copy the Private Key and Public Key into your .env file.');
}

generateKeys().catch(console.error);
