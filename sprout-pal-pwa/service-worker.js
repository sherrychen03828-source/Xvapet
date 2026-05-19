const CACHE_NAME = "sprout-pal-v3";

const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./script.js",
  "./manifest.webmanifest",
  "./assets/icons/apple-touch-icon.png",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/generated-selection/bg-blue-meadow.png",
  "./assets/generated-selection/bg-greenhouse.png",
  "./assets/generated-selection/bg-soft-garden.png",
  "./assets/generated-selection/bg-star-cottage.png",
  "./assets/generated-selection/bg-sunset-farm.png",
  "./assets/generated-selection/pet-axolotl.png",
  "./assets/generated-selection/pet-bunny.png",
  "./assets/generated-selection/pet-cow.png",
  "./assets/generated-selection/pet-duckling.png",
  "./assets/generated-selection/pet-fox.png",
  "./assets/generated-selection/pet-frog.png",
  "./assets/generated-selection/pet-kitten.png",
  "./assets/generated-selection/pet-panda.png",
  "./assets/generated-selection/pet-puppy.png",
  "./assets/generated-selection/pet-raccoon.png",
  "./assets/generated-selection/cutout-pet-axolotl.png",
  "./assets/generated-selection/cutout-pet-bunny.png",
  "./assets/generated-selection/cutout-pet-cow.png",
  "./assets/generated-selection/cutout-pet-duckling.png",
  "./assets/generated-selection/cutout-pet-fox.png",
  "./assets/generated-selection/cutout-pet-frog.png",
  "./assets/generated-selection/cutout-pet-kitten.png",
  "./assets/generated-selection/cutout-pet-panda.png",
  "./assets/generated-selection/cutout-pet-puppy.png",
  "./assets/generated-selection/cutout-pet-raccoon.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).catch(() => caches.match("./index.html"));
    })
  );
});
