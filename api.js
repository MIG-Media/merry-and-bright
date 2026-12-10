
/*************************************************
 * MERRY & BRIGHT
 * Website API Connection - MiG Media
 *************************************************/

const MerryBrightAPI = (() => {

    const API_URL =
        "https://script.google.com/macros/s/AKfycbw3oG8mkcVY7MxjowynXJdXpD3svCp--Fh24Mqa7cQ0xDbqLudqFi7vRZN7WBC1Yfoz/exec";

    async function request(action) {

        const url = new URL(API_URL);
        url.searchParams.set("action", action);

        const controller = new AbortController();

        const timeout = setTimeout(() => {
            controller.abort();
        }, 20000);

        try {

            const response = await fetch(url.toString(), {
                method: "GET",
                redirect: "follow",
                credentials: "omit",
                signal: controller.signal
            });

            if (!response.ok) {
                throw new Error("Server returned " + response.status);
            }

            const data = await response.json();

            if (!data.success) {
                throw new Error(
                    data.message || "Request unsuccessful."
                );
            }

            return data;

        } finally {
            clearTimeout(timeout);
        }
    }

    return {
        getStatus: () => request("status"),
        getDisplays: () => request("displays")
    };

})();
