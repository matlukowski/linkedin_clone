import React from "react";

const NewsWidget: React.FC = () => {
  const newsItems = [
    {
      title: "US hits Brazil with 50% tariff rate",
      time: "15 min temu",
      readers: "4 301 czytelników",
    },
    {
      title: "Meta poaches AI star for $200M",
      time: "9 min temu",
      readers: "",
    },
    {
      title: "TikTok developing US algorithm",
      time: "10 min temu",
      readers: "",
    },
    {
      title: "Delta climbs on new profit targets",
      time: "14 min temu",
      readers: "",
    },
    {
      title: "WK Kellogg sold to Ferrero for $3B",
      time: "9 min temu",
      readers: "",
    },
  ];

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
        {newsItems.map((item, index) => (
          <div
            key={index}
            className="mb-4 last:mb-0 cursor-pointer hover:bg-gray-50 p-2 rounded"
          >
            <h4 className="text-sm font-medium text-gray-900 mb-1">
              {item.title}
            </h4>
            <div className="flex items-center text-xs text-gray-500">
              <span>{item.time}</span>
              {item.readers && (
                <>
                  <span className="mx-1">•</span>
                  <span>{item.readers}</span>
                </>
              )}
            </div>
          </div>
        ))}

        <button className="text-sm text-gray-600 hover:text-blue-600 flex items-center mt-2">
          Pokaż więcej
          <span className="ml-1">⌄</span>
        </button>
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
