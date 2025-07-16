import React, { useState } from "react";
import { useNews } from "../../hooks/useNews";
import { NewsService } from "../../services/newsService";

const NewsWidget: React.FC = () => {
  const { articles, loading, error, refetch } = useNews("business");
  const [showMore, setShowMore] = useState(false);

  const displayedArticles = showMore ? articles : articles.slice(0, 5);

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">LinkedIn News</h3>
            <span className="text-gray-400">ℹ️</span>
          </div>
          <p className="text-sm text-gray-600 mt-1">Najważniejsze artykuły</p>
        </div>
        <div className="p-4">
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-sm text-gray-600">
              Ładowanie wiadomości...
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">LinkedIn News</h3>
            <span className="text-gray-400">ℹ️</span>
          </div>
          <p className="text-sm text-gray-600 mt-1">Najważniejsze artykuły</p>
        </div>
        <div className="p-4">
          <div className="text-center py-4">
            <p className="text-sm text-red-600 mb-2">
              Nie udało się załadować wiadomości
            </p>
            <button
              onClick={refetch}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Spróbuj ponownie
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">LinkedIn Random News</h3>
          <button
            onClick={refetch}
            className="text-gray-400 hover:text-gray-600 text-sm"
            title="Odśwież wiadomości"
          >
            🔄
          </button>
        </div>
      </div>

      <div className="p-4">
        {displayedArticles.map((article, index) => (
          <div
            key={index}
            className="mb-4 last:mb-0 cursor-pointer hover:bg-gray-50 p-2 rounded"
            onClick={() => window.open(article.url, "_blank")}
          >
            <h4
              className="text-sm font-medium text-gray-900 mb-1 overflow-hidden"
              style={{
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
              }}
            >
              {article.title}
            </h4>
            <div className="flex items-center text-xs text-gray-500">
              <span>{NewsService.formatTimeAgo(article.publishedAt)}</span>
              {article.source.name && (
                <>
                  <span className="mx-1">•</span>
                  <span>{article.source.name}</span>
                </>
              )}
            </div>
            {article.description && (
              <p
                className="text-xs text-gray-600 mt-1 overflow-hidden"
                style={{
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                }}
              >
                {article.description}
              </p>
            )}
          </div>
        ))}

        {articles.length > 5 && (
          <button
            onClick={() => setShowMore(!showMore)}
            className="text-sm text-gray-600 hover:text-blue-600 flex items-center mt-2"
          >
            {showMore ? "Pokaż mniej" : "Pokaż więcej"}
            <span className="ml-1">{showMore ? "⌃" : "⌄"}</span>
          </button>
        )}
      </div>

      {/* Dzisiejsza łamigłówka */}
      <div className="border-t border-gray-200 p-4">
        <h4 className="font-semibold text-gray-900 mb-2">
          Dzisiejsza łamigłówka
        </h4>
        <div className="flex items-center">
          <div className="w-10 h-10 bg-blue-500 rounded flex items-center justify-center mr-3">
            <span className="text-white font-bold">Z</span>
          </div>
          <div>
            <h5 className="text-sm font-medium">Zip – szybka łamigłówka</h5>
            <p className="text-xs text-gray-600">
              Rozwiąż w 60 sekund lub mniej!
            </p>
            <p className="text-xs text-gray-500 flex items-center mt-1">
              <span className="mr-1">⚡</span>
              Tylko ty widzisz swój wynik
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewsWidget;
