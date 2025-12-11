// src/service-worker.js
/* eslint-disable no-restricted-globals */

// ============== VERSÃO CORRETA ==============
// APENAS UMA linha com self.__WB_MANIFEST

// O Workbox vai injetar os arquivos de precache aqui
// NÃO duplique esta linha!
self.__WB_MANIFEST;

// Nome do cache
const CACHE_NAME = 'barbearia-cache-v1';

// Instalação do Service Worker
self.addEventListener('install', (event) => {
  console.log('[SW] Instalando service worker...');
  
  // Pula a etapa de espera (ativa imediatamente)
  event.waitUntil(self.skipWaiting());
});

// Ativação
self.addEventListener('activate', (event) => {
  console.log('[SW] Service Worker ativado');
  
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          // Remove caches antigos
          if (cacheName !== CACHE_NAME) {
            console.log('[SW] Removendo cache antigo:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      // Toma controle de todas as abas abertas
      return self.clients.claim();
    })
  );
});

// Intercepta requisições
self.addEventListener('fetch', (event) => {
  // Ignora requisições que não são GET
  if (event.request.method !== 'GET') return;
  
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Cache hit - retorna do cache
        if (response) {
          console.log('[SW] Retornando do cache:', event.request.url);
          return response;
        }

        // Não está no cache, busca na rede
        console.log('[SW] Buscando da rede:', event.request.url);
        return fetch(event.request)
          .then((response) => {
            // Não cacheamos respostas inválidas
            if (!response || response.status !== 200) {
              return response;
            }

            // Clona a resposta
            const responseToCache = response.clone();

            // Abre o cache e adiciona a resposta
            caches.open(CACHE_NAME)
              .then((cache) => {
                cache.put(event.request, responseToCache);
                console.log('[SW] Adicionado ao cache:', event.request.url);
              });

            return response;
          })
          .catch((error) => {
            console.error('[SW] Fetch falhou:', error, event.request.url);
            
            // Para páginas HTML, retorna uma página offline
            if (event.request.headers.get('accept').includes('text/html')) {
              return caches.match('/index.html');
            }
            
            // Para outros tipos, retorna um erro simples
            return new Response('Você está offline. Conecte-se à internet para acessar este recurso.', {
              status: 408,
              headers: { 'Content-Type': 'text/plain' },
            });
          });
      })
  );
});