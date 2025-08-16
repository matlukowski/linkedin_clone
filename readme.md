# LinkedIn Clone - Pełnofunkcjonalna aplikacja społecznościowa

Zaawansowany klon LinkedIn zbudowany w TypeScript z implementacją czatu w czasie rzeczywistym, systemu postów, zarządzania pracą i sieciowania profesjonalnego.

## ✨ Funkcjonalności

### 🎯 Główne funkcje
- **Autentykacja** - Pełna integracja z Clerk (rejestracja, logowanie, zarządzanie profilami)
- **Feed społecznościowy** - Tworzenie, edycja i usuwanie postów z obrazami i filmami
- **System polubień** - Polubienia postów w czasie rzeczywistym
- **Czat w czasie rzeczywistym** - WebSocket-based messaging system z powiadomieniami
- **Sieciowanie** - System połączeń (zaproszenia, akceptacja, odrzucanie)
- **Portal pracy** - Dodawanie, przeglądanie i aplikowanie na oferty pracy
- **Doświadczenie zawodowe** - Zarządzanie CV i doświadczeniem zawodowym
- **Profile użytkowników** - Pełne profile z avatarami i szczegółami
- **Powiadomienia w czasie rzeczywistym** - System powiadomień WebSocket
- **Śledzenie wyświetleń profilu** - Monitorowanie odwiedzin profilu
- **Newsy i aktualności** - Widget z najnowszymi informacjami
- **Performance monitoring** - Zaawansowany system monitoringu wydajności

### 🔧 Zaawansowane funkcje techniczne
- **Optymalizacja bazy danych** - Indeksy MongoDB dla szybkich zapytań
- **Cache system** - Wielopoziomowy system cachowania
- **Rate limiting** - Ochrona przed nadużyciami API
- **WebSocket server** - Czat i powiadomienia w czasie rzeczywistym
- **Middleware authentication** - Bezpieczne API z Clerk
- **File upload** - Obsługa zdjęć i filmów (Multer)
- **Performance tracking** - Szczegółowe metryki wydajności

## 🚀 Quick Start

### Wymagania
- Node.js (v20.19+ lub v22+)
- MongoDB (lokalna instalacja lub konto MongoDB Atlas)
- Git
- Konto Clerk (do autentykacji)

### Instalacja i konfiguracja

1. **Sklonuj repozytorium**
   ```bash
   git clone https://github.com/your-username/linkedin-clone.git
   cd linkedin-clone
   ```

2. **Zainstaluj wszystkie zależności**
   ```bash
   npm run setup
   ```

3. **Konfiguracja zmiennych środowiskowych**
   ```bash
   # Skopiuj przykładowy plik env
   cp backend/.env.example backend/.env
   
   # Edytuj backend/.env z własnymi wartościami:
   # - Connection string MongoDB
   # - Klucze Clerk API
   # - JWT secret key
   ```

4. **Uruchom serwery deweloperskie**
   ```bash
   npm run dev
   ```

To uruchomi:
- 🎨 Frontend: http://localhost:5173
- 🚀 Backend: http://localhost:5000
- 🔌 WebSocket Server: ws://localhost:5000
- 📊 Health check: http://localhost:5000/health

## 📁 Struktura projektu

```
linkedin-clone/
├── frontend/                    # React 19 + TypeScript + Vite
│   ├── src/
│   │   ├── components/         # Komponenty UI
│   │   │   ├── chat/          # System czatu (ChatWindow, ConversationList, UsersList)
│   │   │   ├── feed/          # Feed i posty (CreatePost, Feed, Post, Modale)
│   │   │   ├── jobs/          # Portal pracy (JobsPage, CreateJobForm)
│   │   │   ├── network/       # Sieciowanie (NetworkPage)
│   │   │   ├── profile/       # Profile (ProfileSidebar, Experience, Modals)
│   │   │   ├── layout/        # Layout (Navbar)
│   │   │   └── common/        # Wspólne komponenty (NotificationBadge)
│   │   ├── hooks/             # Custom React hooks
│   │   │   ├── useWebSocket.ts     # WebSocket management
│   │   │   ├── useRealtimeNotifications.ts
│   │   │   └── useUserSync.ts      # User synchronization
│   │   ├── services/          # API services
│   │   │   ├── chatService.ts      # Czat API
│   │   │   ├── jobService.ts       # Praca API
│   │   │   ├── connectionService.ts # Połączenia API
│   │   │   └── newsService.ts      # Newsy API
│   │   ├── contexts/          # React contexts
│   │   │   └── NotificationContext.tsx
│   │   ├── types/             # TypeScript definitions
│   │   └── utils/             # Utility functions
│   └── package.json
├── backend/                     # Node.js + Express + TypeScript + Socket.IO
│   ├── src/
│   │   ├── models/            # Modele MongoDB (Mongoose)
│   │   │   ├── Users.ts       # Model użytkownika (Clerk integration)
│   │   │   ├── Post.ts        # Posty z obrazami/filmami
│   │   │   ├── Job.ts         # Oferty pracy
│   │   │   ├── Connection.ts  # Połączenia między użytkownikami
│   │   │   ├── Message.ts     # Wiadomości czatu
│   │   │   ├── Conversation.ts # Konwersacje
│   │   │   ├── Experience.ts  # Doświadczenie zawodowe
│   │   │   └── ProfileView.ts # Śledzenie wyświetleń profilu
│   │   ├── routes/            # API endpoints
│   │   │   ├── posts.ts       # CRUD postów, polubienia
│   │   │   ├── users.ts       # Profile użytkowników
│   │   │   ├── jobs.ts        # Portal pracy
│   │   │   ├── chats.ts       # System czatu
│   │   │   ├── connections.ts # Sieciowanie
│   │   │   ├── experiences.ts # Doświadczenie zawodowe
│   │   │   ├── metrics.ts     # Metryki wydajności
│   │   │   └── profileViews.ts # Wyświetlenia profilu
│   │   ├── socket/            # WebSocket server
│   │   │   └── socketServer.ts # Czat w czasie rzeczywistym
│   │   ├── middleware/        # Middleware
│   │   │   ├── auth.ts        # Autentykacja Clerk
│   │   │   ├── performance.ts # Monitoring wydajności
│   │   │   └── rateLimiter.ts # Rate limiting
│   │   ├── config/            # Konfiguracja
│   │   │   └── database.ts    # Połączenie MongoDB
│   │   ├── utils/             # Narzędzia
│   │   │   ├── cache.ts       # System cachowania
│   │   │   └── userCache.ts   # Cache użytkowników
│   │   └── server.ts          # Główny serwer
│   └── package.json
├── package.json                # Root package (monorepo scripts)
└── README.md
```

## 🛠️ Dostępne skrypty

### Development
- `npm run dev` - Uruchamia frontend i backend jednocześnie
- `npm run dev:frontend` - Uruchamia tylko frontend development server
- `npm run dev:backend` - Uruchamia tylko backend development server

### Setup & Installation
- `npm run setup` - Instaluje wszystkie zależności (root, frontend, backend)
- `npm run install:all` - Alias dla setup

### Build & Production
- `npm run build` - Buduje frontend i backend dla produkcji
- `npm run build:frontend` - Buduje tylko frontend
- `npm run build:backend` - Buduje tylko backend
- `npm start` - Uruchamia serwer produkcyjny

### Maintenance
- `npm run clean` - Usuwa wszystkie katalogi node_modules

## 🔧 Stack technologiczny

### Frontend
- **React 19** - Najnowsza wersja biblioteki UI
- **TypeScript** - Bezpieczeństwo typów
- **Vite** - Szybki bundler i dev server
- **Tailwind CSS 4** - Utility-first CSS framework
- **React Router Dom** - Routing po stronie klienta
- **Axios** - HTTP client dla API
- **Socket.io-client** - WebSocket client dla real-time communication
- **Clerk React** - Autentykacja i zarządzanie użytkownikami

### Backend
- **Node.js** - JavaScript runtime
- **Express 5** - Web framework
- **TypeScript** - Bezpieczeństwo typów
- **MongoDB** - NoSQL baza danych
- **Mongoose** - MongoDB object modeling z optymalizacjami
- **Socket.IO** - WebSocket server dla real-time features
- **Clerk SDK** - Integracja z systemem autentykacji
- **Multer** - Obsługa uploadów plików
- **bcryptjs** - Hashowanie haseł
- **CORS** - Cross-origin resource sharing

### Narzędzia developerskie i optymalizacje
- **Concurrently** - Równoległe uruchamianie komend
- **Nodemon** - Auto-restart backend przy zmianach
- **ESLint** - Linting kodu
- **Performance middleware** - Monitoring wydajności API
- **Database indexing** - Optymalizacje zapytań MongoDB
- **Cache system** - Wielopoziomowe cachowanie
- **Rate limiting** - Ochrona przed nadużyciami

## 📝 Zmienne środowiskowe

Utwórz plik `backend/.env` z następującymi zmiennymi:

```env
# Konfiguracja serwera
PORT=5000
NODE_ENV=development

# Baza danych
MONGODB_URI=mongodb://localhost:27017/linkedin-clone
# Dla MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/linkedin-clone

# Autentykacja Clerk
CLERK_PUBLISHABLE_KEY=pk_test_your-clerk-key
CLERK_SECRET_KEY=sk_test_your-clerk-secret
CLERK_WEBHOOK_SECRET=your-webhook-secret

# JWT (opcjonalne - głównie Clerk)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-min-32-chars

# Frontend URL (dla CORS w produkcji)
FRONTEND_URL=http://localhost:5173
```

## 🗄️ Konfiguracja bazy danych

### Opcja 1: Lokalna MongoDB
1. Zainstaluj MongoDB lokalnie
2. Uruchom serwis MongoDB
3. Użyj connection string: `mongodb://localhost:27017/linkedin-clone`

### Opcja 2: MongoDB Atlas (Cloud)
1. Utwórz konto w MongoDB Atlas
2. Utwórz nowy cluster
3. Pobierz connection string i dodaj do .env
4. Dodaj swój adres IP do whitelisty

### Automatyczne indeksy
Aplikacja automatycznie tworzy optymalne indeksy dla:
- Posty (author, createdAt)
- Połączenia (senderId, receiverId, status)
- Wiadomości (conversationId, timestamp)
- Oferty pracy (location, skills, experienceLevel)
- Profile użytkowników (clerkId, email)

## 🚀 Deployment

### Frontend (Vercel/Netlify)
```bash
cd frontend
npm run build
# Deploy dist/ folder
```

### Backend (Railway/Render/Heroku)
```bash
cd backend
npm run build
# Deploy with start command: npm start
```

## 🔍 API Endpoints

### Użytkownicy
- `GET /api/users/profile/:id` - Pobierz profil użytkownika
- `PUT /api/users/profile` - Aktualizuj profil użytkownika
- `GET /api/users/search` - Wyszukaj użytkowników
- `POST /api/users/sync` - Synchronizuj użytkownika z Clerk

### Posty
- `GET /api/posts` - Pobierz wszystkie posty (z paginacją)
- `POST /api/posts` - Utwórz nowy post
- `PUT /api/posts/:id` - Aktualizuj post
- `DELETE /api/posts/:id` - Usuń post
- `POST /api/posts/:id/like` - Polub/odlub post

### Połączenia sieciowe
- `POST /api/connections/request` - Wyślij zaproszenie do połączenia
- `PUT /api/connections/accept/:id` - Zaakceptuj zaproszenie
- `PUT /api/connections/reject/:id` - Odrzuć zaproszenie
- `GET /api/connections` - Pobierz połączenia użytkownika
- `GET /api/connections/pending` - Pobierz oczekujące zaproszenia

### Czat
- `GET /api/chats/conversations` - Pobierz konwersacje
- `GET /api/chats/conversations/:id/messages` - Pobierz wiadomości
- `POST /api/chats/conversations` - Rozpocznij nową konwersację
- `POST /api/chats/messages` - Wyślij wiadomość
- `PUT /api/chats/messages/:id/read` - Oznacz jako przeczytane

### Oferty pracy
- `GET /api/jobs` - Pobierz oferty pracy (z filtrami)
- `POST /api/jobs` - Dodaj nową ofertę pracy
- `PUT /api/jobs/:id` - Aktualizuj ofertę pracy
- `DELETE /api/jobs/:id` - Usuń ofertę pracy
- `POST /api/jobs/:id/apply` - Aplikuj na ofertę

### Doświadczenie zawodowe
- `GET /api/experiences/:userId` - Pobierz doświadczenie użytkownika
- `POST /api/experiences` - Dodaj doświadczenie zawodowe
- `PUT /api/experiences/:id` - Aktualizuj doświadczenie
- `DELETE /api/experiences/:id` - Usuń doświadczenie

### Wyświetlenia profilu
- `POST /api/profile-views` - Zarejestruj wyświetlenie profilu
- `GET /api/profile-views/:userId` - Pobierz statystyki wyświetleń

### Metryki wydajności
- `GET /api/metrics` - Pobierz metryki wydajności API

## 🧪 Testowanie

### Backend API
```bash
# Test health check
curl http://localhost:5000/health

# Test posts endpoint
curl http://localhost:5000/api/posts

# Test WebSocket connection
# Użyj narzędzi dev w przeglądarce na ws://localhost:5000
```

### Frontend
Otwórz http://localhost:5173 w przeglądarce i przetestuj:
- Rejestrację/logowanie przez Clerk
- Tworzenie postów z obrazami
- System czatu w czasie rzeczywistym
- Funkcje sieciowania
- Portal pracy

## 📊 Status projektu

### ✅ Zaimplementowane funkcjonalności
- [x] Pełna autentykacja (Clerk)
- [x] System postów (CRUD, polubienia)
- [x] Czat w czasie rzeczywistym (WebSocket)
- [x] Sieciowanie (zaproszenia, połączenia)
- [x] Portal pracy (dodawanie, przeglądanie, aplikowanie)
- [x] Doświadczenie zawodowe
- [x] Profile użytkowników
- [x] Upload obrazów i filmów
- [x] Powiadomienia w czasie rzeczywistym
- [x] Performance monitoring
- [x] Database optimization (indexing)
- [x] Cache system
- [x] Rate limiting

### 🚧 W trakcie rozwoju
- [ ] System powiadomień email
- [ ] Zaawansowane wyszukiwanie
- [ ] Mobile app (React Native)
- [ ] Admin panel

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## 📄 Licencja

Ten projekt jest licencjonowany na licencji MIT - szczegóły w pliku LICENSE.

## 👨‍💻 Autor

LinkedIn Clone - Zaawansowana aplikacja społecznościowa

Project Link: [GitHub Repository](https://github.com/your-username/linkedin-clone)

## 🙏 Podziękowania

- LinkedIn za inspirację
- Zespół React za niesamowity framework
- Zespół MongoDB za doskonałą bazę danych
- Clerk za prostą integrację autentykacji
- Socket.IO za real-time communication
- Społeczność open source
