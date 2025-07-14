import React, { useState, useCallback } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import {
  SignedIn,
  SignedOut,
  SignInButton,
  SignUpButton,
} from "@clerk/clerk-react";
import Navbar from "./components/layout/Navbar";
import FeedComponent from "./components/feed/Feed";
import CreatePost from "./components/feed/CreatePost";
import ProfileSidebar from "./components/profile/ProfileSidebar";
import NewsWidget from "./components/news/NewsWidget";
import AdsWidget from "./components/ads/AdsWidget";

const Home = () => {
  const [refreshKey, setRefreshKey] = useState(0);

  const handlePostCreated = useCallback(() => {
    setRefreshKey((prev) => prev + 1);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Lewa kolumna - Profil */}
        <div className="lg:col-span-3">
          <ProfileSidebar />
        </div>

        {/* Środkowa kolumna - Feed */}
        <div className="lg:col-span-6">
          <CreatePost onPostCreated={handlePostCreated} />
          <FeedComponent key={refreshKey} />
        </div>

        {/* Prawa kolumna - News i reklamy */}
        <div className="lg:col-span-3">
          <NewsWidget />
          <AdsWidget />
        </div>
      </div>
    </div>
  );
};

// ... existing code ...

const Feed = () => (
  <div className="p-8">
    <h1 className="text-2xl font-bold">Feed</h1>
    <p>Tutaj będzie lista postów</p>
  </div>
);

const Profile = () => (
  <div className="p-8">
    <h1 className="text-2xl font-bold">Profil użytkownika</h1>
    <p>Twój profil LinkedIn</p>
  </div>
);

const Login = () => (
  <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
    <div className="sm:mx-auto sm:w-full sm:max-w-md">
      <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
        Zaloguj się do LinkedIn
      </h2>
    </div>

    <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
      <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
        <div className="space-y-4">
          <SignInButton mode="modal">
            <button className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
              Zaloguj się
            </button>
          </SignInButton>

          <SignUpButton mode="modal">
            <button className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
              Zarejestruj się
            </button>
          </SignUpButton>
        </div>
      </div>
    </div>
  </div>
);

const Network = () => (
  <div className="p-8">
    <h1 className="text-2xl font-bold">Moja sieć</h1>
    <p>Zarządzaj swoimi kontaktami</p>
  </div>
);

const Jobs = () => (
  <div className="p-8">
    <h1 className="text-2xl font-bold">Praca</h1>
    <p>Znajdź swoją wymarzoną pracę</p>
  </div>
);

const Messages = () => (
  <div className="p-8">
    <h1 className="text-2xl font-bold">Wiadomości</h1>
    <p>Twoje rozmowy</p>
  </div>
);

const Notifications = () => (
  <div className="p-8">
    <h1 className="text-2xl font-bold">Powiadomienia</h1>
    <p>Najnowsze aktywności</p>
  </div>
);

const Premium = () => (
  <div className="p-8">
    <h1 className="text-2xl font-bold">Premium</h1>
    <p>Ulepsz swoje doświadczenie LinkedIn</p>
  </div>
);

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-100">
        <SignedOut>
          <Login />
        </SignedOut>
        <SignedIn>
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/feed" element={<Feed />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/network" element={<Network />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/premium" element={<Premium />} />
          </Routes>
        </SignedIn>
      </div>
    </Router>
  );
}

export default App;
