import { EventEmitter } from 'events';

interface WebhookResponse {
    context: any;
    message: any;
    error?: any;
}

export class WebhookManager extends EventEmitter {
    private pendingRequests: Map<string, (response: WebhookResponse) => void>;
    private static instance: WebhookManager;

    private constructor() {
        super();
        this.pendingRequests = new Map();
    }

    public static getInstance(): WebhookManager {
        if (!WebhookManager.instance) {
            WebhookManager.instance = new WebhookManager();
        }
        return WebhookManager.instance;
    }

    public waitForResponse(messageId: string, timeoutMs: number = 15000): Promise<WebhookResponse> {
        return new Promise((resolve, reject) => {
            const timeout = setTimeout(() => {
                this.pendingRequests.delete(messageId);
                reject(new Error(`Timeout waiting for response for messageId: ${messageId}`));
            }, timeoutMs);

            this.pendingRequests.set(messageId, (response) => {
                clearTimeout(timeout);
                this.pendingRequests.delete(messageId);
                resolve(response);
            });
        });
    }

    public handleCallback(action: string, payload: any) {
        const messageId = payload?.context?.message_id;
        if (messageId && this.pendingRequests.has(messageId)) {
            const resolve = this.pendingRequests.get(messageId);
            if (resolve) {
                resolve(payload);
            }
        } else {
            console.log(`Received callback for unknown or timed-out messageId: ${messageId}`);
        }
    }
}
