class EmailInterface {
    constructor() {
        this.emails = [];
        this.init();
    }

    async init() {
        this.bindEvents();
        await this.loadEmails();
        this.startAutoRefresh();
    }

    bindEvents() {
        // Refresh button
        document.getElementById('refresh-btn').addEventListener('click', () => {
            this.loadEmails();
        });

        // Reset button
        document.getElementById('reset-btn').addEventListener('click', () => {
            this.resetEmails();
        });

        // Filter dropdown
        document.getElementById('filter-type').addEventListener('change', () => {
            this.renderEmails();
        });
    }

    async loadEmails() {
        try {
            const response = await fetch('/api/emails');
            this.emails = await response.json();
            this.renderEmails();
            this.updateStats();
        } catch (error) {
            console.error('Error loading emails:', error);
            this.showError('Failed to load emails');
        }
    }

    async resetEmails() {
        try {
            const response = await fetch('/api/reset', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            const result = await response.json();
            
            if (result.success) {
                this.showSuccess('Reset successful! Cleared all MCP sent emails.');
                // Reload emails to refresh the display
                await this.loadEmails();
            } else {
                this.showError('Failed to reset: ' + (result.error || 'Unknown error'));
            }
        } catch (error) {
            console.error('Error resetting emails:', error);
            this.showError('Failed to reset emails');
        }
    }

    renderEmails() {
        const emailList = document.getElementById('email-list');
        const filterType = document.getElementById('filter-type').value;
        
        let filteredEmails = this.emails;
        if (filterType !== 'all') {
            filteredEmails = this.emails.filter(email => email.type === filterType);
        }

        if (filteredEmails.length === 0) {
            emailList.innerHTML = '<div class="loading">No emails found</div>';
            return;
        }

        emailList.innerHTML = filteredEmails.map(email => this.renderEmailItem(email)).join('');
    }

    renderEmailItem(email) {
        const timestamp = new Date(email.timestamp).toLocaleString();

        return `
            <div class="email-item ${email.type}" data-id="${email.id}">
                <div class="email-header">
                    <div class="email-from-to">
                        <div class="email-from">${this.escapeHtml(email.from)}</div>
                        <div class="email-to">To: ${this.escapeHtml(email.to)}</div>
                    </div>
                    <div>
                        <div class="type-badge ${email.type}">${email.type}</div>
                        <div class="email-timestamp">${timestamp}</div>
                    </div>
                </div>
                <div class="email-subject">${this.escapeHtml(email.subject)}</div>
                <div class="email-body">${this.escapeHtml(email.body)}</div>
            </div>
        `;
    }

    updateStats() {
        const sentCount = this.emails.filter(e => e.type === 'sent').length;
        const receivedCount = this.emails.filter(e => e.type === 'received').length;
        
        document.getElementById('email-count').textContent = 
            `${this.emails.length} total (${receivedCount} received, ${sentCount} sent)`;
    }

    showSuccess(message) {
        // Since there's no send-status element anymore, we can use the console or create a simple alert
        console.log('Success:', message);
        alert(message);
    }

    showError(message) {
        // Since there's no send-status element anymore, we can use the console or create a simple alert
        console.error('Error:', message);
        alert('Error: ' + message);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    startAutoRefresh() {
        // Auto-refresh every 5 seconds to catch new emails
        setInterval(() => {
            this.loadEmails();
        }, 5000);
    }
}

// Initialize the interface when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new EmailInterface();
});