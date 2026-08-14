const CACHE_NAME = "inventario-qr-v1";

const ARCHIVOS = [
    "./",
    "./index.html",
    "./style.css",
    "./app.js"
];


self.addEventListener(
    "install",
    event => {

        event.waitUntil(

            caches.open(CACHE_NAME)
                .then(cache => {

                    return cache.addAll(
                        ARCHIVOS
                    );

                })

        );

    }
);


self.addEventListener(
    "fetch",
    event => {

        event.respondWith(

            caches.match(event.request)
                .then(response => {

                    return response ||
                        fetch(event.request);

                })

        );

    }
);