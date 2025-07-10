import React from "react";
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

const Home = () => (
  <div className="max-w-7xl mx-auto px-4 py-6">
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Lewa kolumna - Profil */}
      <div className="lg:col-span-3">
        <ProfileSidebar />
      </div>

      {/* Środkowa kolumna - Feed */}
      <div className="lg:col-span-6">
        <CreatePost />
        <FeedComponent />
      </div>

      {/* Prawa kolumna - News i reklamy */}
      <div className="lg:col-span-3">
        <NewsWidget />
        <AdsWidget />
      </div>
    </div>
  </div>
);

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
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="max-w-md w-full space-y-8">
      <div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Zaloguj się do swojego konta
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Lub{" "}
          <SignUpButton mode="modal">
            <button className="font-medium text-blue-600 hover:text-blue-500">
              utwórz nowe konto
            </button>
          </SignUpButton>
        </p>
      </div>
      <div className="mt-8 space-y-6">
        <SignInButton mode="modal">
          <button className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
            Zaloguj się
          </button>
        </SignInButton>
      </div>
    </div>
  </div>
);

const Network = () => (
  <div className="p-8">
    <h1 className="text-2xl font-bold">Moja sieć</h1>
    <p>Zarządzaj swoją siecią kontaktów</p>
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
    <p>Twoje konwersacje</p>
  </div>
);

const Notifications = () => (
  <div className="p-8">
    <h1 className="text-2xl font-bold">Powiadomienia</h1>
    <p>Ostatnie powiadomienia</p>
  </div>
);

const Premium = () => (
  <div className="p-8">
    <h1 className="text-2xl font-bold text-amber-600">LinkedIn Premium</h1>
    <p>Odkryj wszystkie możliwości Premium</p>
  </div>
);

function App() {
  return (
    <Router>
      <SignedOut>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<Login />} />
        </Routes>
      </SignedOut>
      <SignedIn>
        <Navbar />
        <div className="bg-gray-50 min-h-screen">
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
        </div>
      </SignedIn>
    </Router>
  );
}

export default App;
