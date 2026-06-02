import React from 'react'

function App() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#121212] text-gray-900 dark:text-white">
      <div className="flex">
        <aside className="w-64 bg-white dark:bg-[#040404] p-6 min-h-screen border-r border-gray-200 dark:border-gray-800">
          <div className="text-2xl font-bold mb-8">My Music</div>
          <nav className="space-y-3">
            <a href="#" className="block text-sm text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white">Home</a>
            <a href="#" className="block text-sm text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white">Search</a>
            <a href="#" className="block text-sm text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white">Your Library</a>
          </nav>
        </aside>
        <main className="flex-1 p-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-semibold">Good evening</h1>
            <div className="space-x-2">
              <button className="px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded">Upgrade</button>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg flex items-center gap-4">
                <div className="w-16 h-16 bg-gray-300 dark:bg-gray-700 rounded-md flex items-center justify-center text-xs">Art</div>
                <div>
                  <div className="font-semibold">Playlist {i + 1}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Artist</div>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
      <footer className="fixed bottom-0 left-0 right-0 bg-gray-50 dark:bg-[#121212] border-t border-gray-200 dark:border-gray-800 p-4">
        <div className="max-w-7xl mx-auto">Player (mock)</div>
      </footer>
    </div>
  )
}

export default App
