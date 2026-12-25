// Send requests to the backend API
async function request(path, method = 'GET', data = null) {
    const options = {
        method: method,
        credentials: 'same-origin',
        headers: {
            'Content-Type': 'application/json'
        }
    };

    if (data !== null) {
        options.body = JSON.stringify(data);
    }

    const response = await fetch('/api' + path, options);
    const result = await response.json();

    if (!response.ok) {
        const error = new Error(
            result.error || 'Request failed'
        );

        error.status = response.status;
        throw error;
    }

    return result;
}

// Shared API methods
const api = {
    get(path) {
        return request(path);
    },

    post(path, data = null) {
        return request(path, 'POST', data);
    }
};