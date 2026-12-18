/*************************************************
 * MERRY & BRIGHT
 * Website API Connection - MiG Media
 * Build 26B: adventure cheers
 *************************************************/

const MerryBrightAPI = (() => {

    const API_URL =
        "https://script.google.com/macros/s/AKfycbw3oG8mkcVY7MxjowynXJdXpD3svCp--Fh24Mqa7cQ0xDbqLudqFi7vRZN7WBC1Yfoz/exec";

    const DEVICE_KEY = "merryBrightDeviceId";

    function getDeviceId() {
        let id = localStorage.getItem(DEVICE_KEY);

        if (!id) {
            id = crypto.randomUUID();
            localStorage.setItem(DEVICE_KEY, id);
        }

        return id;
    }

    async function request(action, payload = null) {

        const url = new URL(API_URL);
        const controller = new AbortController();

        const timeout = setTimeout(() => {
            controller.abort();
        }, 20000);

        const options = {
            method: payload === null ? "GET" : "POST",
            redirect: "follow",
            credentials: "omit",
            signal: controller.signal
        };

        if (payload === null) {
            url.searchParams.set("action", action);
        } else {
            options.headers = {
                "Content-Type": "text/plain;charset=UTF-8"
            };

            options.body = JSON.stringify({
                ...payload,
                action: action,
                deviceId: getDeviceId()
            });
        }

        try {

            const response = await fetch(
                url.toString(),
                options
            );

            if (!response.ok) {
                throw new Error(
                    "Server returned " + response.status
                );
            }

            const data = await response.json();

            if (!data.success) {
                throw new Error(
                    data.message || "Request unsuccessful."
                );
            }

            return data;

        } catch (error) {

            if (error.name === "AbortError") {
                throw new Error(
                    "The request timed out. Please check before trying again."
                );
            }

            throw error;

        } finally {
            clearTimeout(timeout);
        }
    }

    return {
        getDeviceId: getDeviceId,
        getStatus: () => request("status"),
        getDisplays: () => request("displays"),
        getStats: () => request("stats"),
        submitDisplay: (data) => request("submit", data),
        removeDisplay: (data) => request("remove", data),
        cheerDisplay: (displayId) => request("cheer", { displayId }),
        visitDisplay: (displayId) => request("visit", { displayId }),
        reportDisplay: (data) => request("report", data),
        cheerAdventure: (displayIds) => request("adventurecheers", { displayIds })
    };
})();
