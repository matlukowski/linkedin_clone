import React, { useState } from "react";
import { Link } from "react-router-dom";
import { UserButton } from "@clerk/clerk-react";
import { useNotifications } from "../../contexts/NotificationContext";
import { useRealtimeNotifications } from "../../hooks/useRealtimeNotifications";
import { NotificationBadge } from "../common";

const Navbar: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { counts, clearMessageNotifications, clearConnectionNotifications } = useNotifications();
  
  // Enable real-time notifications - TEMPORARILY DISABLED to fix polling spam
  // useRealtimeNotifications();

  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50 h-16">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          {/* Logo i wyszukiwarka */}
          <div className="flex items-center space-x-2 sm:space-x-4">
            {/* Logo LinkedIn */}
            <Link to="/" className="flex items-center">
              <div className="w-8 h-8 bg-blue-600 rounded-sm flex items-center justify-center">
                <span className="text-white font-bold text-lg">in</span>
              </div>
            </Link>

            {/* Pasek wyszukiwania - ukryty na bardzo małych ekranach */}
            <div className="relative hidden md:block">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg
                  className="h-4 w-4 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              <input
                type="search"
                placeholder="Szukaj"
                className="pl-10 pr-4 py-2 w-48 md:w-64 bg-blue-50 border border-transparent rounded-md text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:bg-white focus:border-blue-300 focus:ring-2 focus:ring-blue-300"
              />
            </div>

            {/* Ikona wyszukiwania na mobilnych */}
            <button className="md:hidden p-2 text-gray-600 hover:text-gray-900">
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </button>
          </div>

          {/* Nawigacja główna - Desktop */}
          <div className="hidden md:flex space-x-4 lg:space-x-8 pt-2">
            {/* Strona główna */}
            <Link
              to="/"
              className="flex flex-col items-center text-gray-600 hover:text-gray-900 transition-colors group"
            >
              <svg
                className="w-6 h-6 mb-1 group-hover:text-blue-600"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M9 19v-6h6v6h4v-8l-7-6-7 6v8h4z" />
              </svg>
              <span className="text-xs font-medium hidden lg:block">
                Strona główna
              </span>
            </Link>

            {/* Moja sieć */}
            <Link
              to="/network"
              onClick={clearConnectionNotifications}
              className="flex flex-col items-center text-gray-600 hover:text-gray-900 transition-colors group relative"
            >
              <div className="relative">
                <svg
                  className="w-6 h-6 mb-1 group-hover:text-blue-600"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9V7L15 1H5C3.89 1 3 1.89 3 3V21A2 2 0 0 0 5 23H19A2 2 0 0 0 21 21V11L21 9M12 8C13.3 8 14.3 8.3 15.3 9.3L16.7 7.9C15.2 6.4 13.7 6 12 6S8.8 6.4 7.3 7.9L8.7 9.3C9.7 8.3 10.7 8 12 8M12 10C12.7 10 13.3 10.2 13.9 10.8L15.3 9.4C14.3 8.4 13.2 8 12 8S9.7 8.4 8.7 9.4L10.1 10.8C10.7 10.2 11.3 10 12 10M12 12C12.4 12 12.7 12.1 13 12.4L12 13.4L11 12.4C11.3 12.1 11.6 12 12 12Z" />
                </svg>
                <NotificationBadge count={counts.connections} />
              </div>
              <span className="text-xs font-medium hidden lg:block">
                Moja sieć
              </span>
            </Link>

            {/* Praca */}
            <Link
              to="/jobs"
              className="flex flex-col items-center text-gray-600 hover:text-gray-900 transition-colors group"
            >
              <svg
                className="w-6 h-6 mb-1 group-hover:text-blue-600"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M10 2H14C14.55 2 15 2.45 15 3V4H20C20.55 4 21 4.45 21 5S20.55 6 20 6H19V19C19 20.1 18.1 21 17 21H7C5.9 21 5 20.1 5 19V6H4C3.45 6 3 5.55 3 5S3.45 4 4 4H9V3C9 2.45 9.45 2 10 2M11 4H13V4H11V4Z" />
              </svg>
              <span className="text-xs font-medium hidden lg:block">Praca</span>
            </Link>

            {/* Wiadomości */}
            <Link
              to="/messages"
              onClick={clearMessageNotifications}
              className="flex flex-col items-center text-gray-600 hover:text-gray-900 transition-colors group relative"
            >
              <div className="relative">
                <svg
                  className="w-6 h-6 mb-1 group-hover:text-blue-600"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M20 2H4C2.9 2 2 2.9 2 4V22L6 18H20C21.1 18 22 17.1 22 16V4C22 2.9 21.1 2 20 2M20 16H5.17L4 17.17V4H20V16Z" />
                </svg>
                <NotificationBadge count={counts.messages} />
              </div>
              <span className="text-xs font-medium hidden lg:block">
                Wiadomości
              </span>
            </Link>

            {/* Powiadomienia */}
            <Link
              to="/notifications"
              className="flex flex-col items-center text-gray-600 hover:text-gray-900 transition-colors group relative"
            >
              <svg
                className="w-6 h-6 mb-1 group-hover:text-blue-600"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9V7L15 1H5C3.89 1 3 1.89 3 3V21A2 2 0 0 0 5 23H19A2 2 0 0 0 21 21V11L21 9Z" />
              </svg>
              <span className="text-xs font-medium hidden lg:block">
                Powiadomienia
              </span>
              {/* Kropka powiadomienia */}
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></div>
            </Link>

            {/* Separator */}
            <div className="w-px h-6 bg-gray-300 hidden lg:block"></div>

            {/* Profil - UserButton z Clerk */}
            <div className="flex flex-col items-center text-gray-600 hover:text-gray-900 transition-colors group">
              <div className="mb-1">
                <UserButton
                  afterSignOutUrl="/"
                  appearance={{
                    elements: {
                      userButtonText: "hidden",
                    },
                  }}
                />
              </div>
            </div>
          </div>

          {/* Ikony dla urządzeń mobilnych */}
          <div className="flex md:hidden items-center space-x-4">
            {/* Wiadomości - Mobile */}
            <Link
              to="/messages"
              onClick={clearMessageNotifications}
              className="text-gray-600 hover:text-gray-900 transition-colors relative"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20 2H4C2.9 2 2 2.9 2 4V22L6 18H20C21.1 18 22 17.1 22 16V4C22 2.9 21.1 2 20 2M20 16H5.17L4 17.17V4H20V16Z" />
              </svg>
              <NotificationBadge count={counts.messages} />
            </Link>

            {/* Powiadomienia - Mobile */}
            <Link
              to="/notifications"
              className="text-gray-600 hover:text-gray-900 transition-colors relative"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9V7L15 1H5C3.89 1 3 1.89 3 3V21A2 2 0 0 0 5 23H19A2 2 0 0 0 21 21V11L21 9Z" />
              </svg>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></div>
            </Link>

            {/* UserButton dla mobile */}
            <div className="flex items-center">
              <UserButton afterSignOutUrl="/" />
            </div>

            {/* Hamburger Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-gray-600 hover:text-gray-900 transition-colors p-2"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                {isMobileMenuOpen ? (
                  <path d="M18.3 5.71c-.39-.39-1.02-.39-1.41 0L12 10.59 7.11 5.7c-.39-.39-1.02-.39-1.41 0-.39.39-.39 1.02 0 1.41L10.59 12 5.7 16.89c-.39.39-.39 1.02 0 1.41.39.39 1.02.39 1.41 0L12 13.41l4.89 4.88c.39.39 1.02.39 1.41 0 .39-.39.39-1.02 0-1.41L13.41 12l4.89-4.89c.38-.38.38-1.02-.01-1.4z" />
                ) : (
                  <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 bg-white">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {/* Pasek wyszukiwania mobilny */}
              <div className="relative mb-3">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg
                    className="h-4 w-4 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
                <input
                  type="search"
                  placeholder="Szukaj"
                  className="pl-10 pr-4 py-2 w-full bg-blue-50 border border-transparent rounded-md text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:bg-white focus:border-blue-300 focus:ring-2 focus:ring-blue-300"
                />
              </div>

              <Link
                to="/"
                className="flex items-center px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <svg
                  className="w-5 h-5 mr-3"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M9 19v-6h6v6h4v-8l-7-6-7 6v8h4z" />
                </svg>
                Strona główna
              </Link>

              <Link
                to="/network"
                className="flex items-center px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  clearConnectionNotifications();
                }}
              >
                <div className="relative mr-3">
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9V7L15 1H5C3.89 1 3 1.89 3 3V21A2 2 0 0 0 5 23H19A2 2 0 0 0 21 21V11L21 9M12 8C13.3 8 14.3 8.3 15.3 9.3L16.7 7.9C15.2 6.4 13.7 6 12 6S8.8 6.4 7.3 7.9L8.7 9.3C9.7 8.3 10.7 8 12 8M12 10C12.7 10 13.3 10.2 13.9 10.8L15.3 9.4C14.3 8.4 13.2 8 12 8S9.7 8.4 8.7 9.4L10.1 10.8C10.7 10.2 11.3 10 12 10M12 12C12.4 12 12.7 12.1 13 12.4L12 13.4L11 12.4C11.3 12.1 11.6 12 12 12Z" />
                  </svg>
                  <NotificationBadge count={counts.connections} className="-top-2 -right-2" />
                </div>
                Moja sieć
              </Link>

              <Link
                to="/jobs"
                className="flex items-center px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <svg
                  className="w-5 h-5 mr-3"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M10 2H14C14.55 2 15 2.45 15 3V4H20C20.55 4 21 4.45 21 5S20.55 6 20 6H19V19C19 20.1 18.1 21 17 21H7C5.9 21 5 20.1 5 19V6H4C3.45 6 3 5.55 3 5S3.45 4 4 4H9V3C9 2.45 9.45 2 10 2M11 4H13V4H11V4Z" />
                </svg>
                Praca
              </Link>

              <Link
                to="/messages"
                className="flex items-center px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  clearMessageNotifications();
                }}
              >
                <div className="relative mr-3">
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M20 2H4C2.9 2 2 2.9 2 4V22L6 18H20C21.1 18 22 17.1 22 16V4C22 2.9 21.1 2 20 2M20 16H5.17L4 17.17V4H20V16Z" />
                  </svg>
                  <NotificationBadge count={counts.messages} className="-top-2 -right-2" />
                </div>
                Wiadomości
              </Link>

              <Link
                to="/notifications"
                className="flex items-center px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <svg
                  className="w-5 h-5 mr-3"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9V7L15 1H5C3.89 1 3 1.89 3 3V21A2 2 0 0 0 5 23H19A2 2 0 0 0 21 21V11L21 9Z" />
                </svg>
                Powiadomienia
              </Link>

              <div className="border-t border-gray-200 my-2"></div>

              <div className="flex items-center px-3 py-2">
                <div className="mr-3">
                  <UserButton afterSignOutUrl="/" />
                </div>
                <span className="text-base font-medium text-gray-600">
                  Mój profil
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
