import { useState, useEffect, useRef, useCallback } from 'react'

// Rage-inducing messages that appear during gameplay
const RAGE_MESSAGES = [
  "CLICK FASTER! 😡",
  "IS THAT ALL YOU'VE GOT?! 🔥",
  "MY GRANDMA CLICKS FASTER! 👵",
  "PATHETIC CLICKING SPEED! 😤",
  "CLICK LIKE YOUR LIFE DEPENDS ON IT! ⚡",
  "WEAK! ABSOLUTELY WEAK! 💪",
  "CLICK HARDER! BREAK YOUR MOUSE! 🖱️💥",
  "YOU CALL THAT CLICKING?! 🙄",
  "FASTER! FASTER! FASTER! 🏃‍♂️💨",
  "CLICK OR DIE! ☠️",
  "UNLEASH YOUR INNER RAGE! 👹",
  "DESTROY THAT BUTTON! 💀",
  "NO MERCY! CLICK WITHOUT LIMITS! 🚫",
  "RAGE MODE: ACTIVATED! 🔴",
  "CLICK UNTIL YOUR FINGERS BLEED! 🩸"
]

// Motivational messages for high performance
const MOTIVATIONAL_MESSAGES = [
  "NOW WE'RE TALKING! 🔥",
  "THAT'S THE SPIRIT! 💪",
  "UNLEASH THE BEAST! 👹",
  "PURE CLICKING FURY! ⚡",
  "UNSTOPPABLE FORCE! 🌪️",
  "CLICKING MACHINE! 🤖",
  "ABSOLUTE MADNESS! 🤯",
  "LEGENDARY CLICKING! 👑",
  "GODLIKE PERFORMANCE! ⚡👑",
  "MAXIMUM OVERDRIVE! 🚀"
]

// Achievement thresholds and rewards
const ACHIEVEMENTS = [
  { threshold: 100, name: "Rage Beginner", emoji: "😠", message: "You've started your rage journey!" },
  { threshold: 500, name: "Anger Management", emoji: "😡", message: "Your anger is growing stronger!" },
  { threshold: 1000, name: "Fury Unleashed", emoji: "🔥", message: "The fury has been unleashed!" },
  { threshold: 2500, name: "Rage Master", emoji: "👹", message: "You are a master of rage!" },
  { threshold: 5000, name: "Click Destroyer", emoji: "💀", message: "You destroy everything you click!" },
  { threshold: 10000, name: "Rage God", emoji: "⚡", message: "You have ascended to rage godhood!" },
  { threshold: 25000, name: "Ultimate Clicker", emoji: "👑", message: "You are the ultimate clicking machine!" }
]

function App() {
  const [clicks, setClicks] = useState(0)
  const [timeLeft, setTimeLeft] = useState(10)
  const [gameActive, setGameActive] = useState(false)
  const [gameStarted, setGameStarted] = useState(false)
  const [cps, setCps] = useState(0) // Clicks per second
  const [maxCps, setMaxCps] = useState(0)
  const [rageLevel, setRageLevel] = useState(0)
  const [currentMessage, setCurrentMessage] = useState("CLICK TO UNLEASH YOUR RAGE!")
  const [buttonSize, setButtonSize] = useState(1)
  const [buttonColor, setButtonColor] = useState('bg-red-500')
  const [screenShake, setScreenShake] = useState(false)
  const [achievements, setAchievements] = useState([])
  const [showAchievement, setShowAchievement] = useState(null)
  const [clickHistory, setClickHistory] = useState([])
  const [totalGames, setTotalGames] = useState(0)
  const [bestScore, setBestScore] = useState(0)
  const [rageMode, setRageMode] = useState(false)
  
  const clickTimesRef = useRef([])
  const gameTimerRef = useRef(null)
  const cpsTimerRef = useRef(null)
  const rageTimerRef = useRef(null)

  // Colors for different rage levels
  const rageColors = [
    'bg-red-500', 'bg-red-600', 'bg-red-700', 'bg-red-800', 'bg-red-900',
    'bg-orange-600', 'bg-yellow-600', 'bg-green-600', 'bg-blue-600', 'bg-purple-600',
    'bg-pink-600', 'bg-indigo-600', 'bg-gray-900'
  ]

  // Start game
  const startGame = () => {
    setGameStarted(true)
    setGameActive(true)
    setClicks(0)
    setTimeLeft(10)
    setCps(0)
    setRageLevel(0)
    setButtonSize(1)
    setButtonColor('bg-red-500')
    setCurrentMessage("CLICK FASTER! TIME IS RUNNING OUT!")
    setRageMode(false)
    clickTimesRef.current = []
    setTotalGames(prev => prev + 1)
    
    // Start game timer
    gameTimerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          endGame()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    
    // Start CPS calculator
    cpsTimerRef.current = setInterval(calculateCPS, 100)
  }

  // End game
  const endGame = useCallback(() => {
    setGameActive(false)
    
    // Update best score
    if (clicks > bestScore) {
      setBestScore(clicks)
    }
    
    // Add to history
    const gameResult = {
      clicks,
      cps: maxCps,
      rageLevel,
      date: new Date().toLocaleString()
    }
    setClickHistory(prev => [gameResult, ...prev.slice(0, 9)]) // Keep last 10 games
    
    // Final message
    if (clicks < 50) {
      setCurrentMessage("PATHETIC! TRY HARDER NEXT TIME! 😤")
    } else if (clicks < 100) {
      setCurrentMessage("NOT BAD, BUT YOU CAN DO BETTER! 💪")
    } else if (clicks < 200) {
      setCurrentMessage("IMPRESSIVE RAGE! KEEP IT UP! 🔥")
    } else {
      setCurrentMessage("LEGENDARY CLICKING FURY! 👑⚡")
    }
    
    // Clear timers
    if (gameTimerRef.current) clearInterval(gameTimerRef.current)
    if (cpsTimerRef.current) clearInterval(cpsTimerRef.current)
    if (rageTimerRef.current) clearInterval(rageTimerRef.current)
  }, [clicks, maxCps, rageLevel, bestScore])

  // Handle click
  const handleClick = useCallback(() => {
    if (!gameActive) return
    
    const now = Date.now()
    clickTimesRef.current.push(now)
    
    // Keep only last 2 seconds of clicks for CPS calculation
    clickTimesRef.current = clickTimesRef.current.filter(time => now - time < 2000)
    
    setClicks(prev => {
      const newClicks = prev + 1
      
      // Check achievements
      ACHIEVEMENTS.forEach(achievement => {
        if (newClicks >= achievement.threshold && !achievements.includes(achievement.name)) {
          setAchievements(prevAch => [...prevAch, achievement.name])
          setShowAchievement(achievement)
          setTimeout(() => setShowAchievement(null), 3000)
        }
      })
      
      return newClicks
    })
    
    // Increase rage level based on clicks
    const newRageLevel = Math.min(Math.floor(clicks / 20), rageColors.length - 1)
    setRageLevel(newRageLevel)
    setButtonColor(rageColors[newRageLevel])
    
    // Increase button size with rage
    setButtonSize(1 + newRageLevel * 0.1)
    
    // Screen shake effect for high rage
    if (newRageLevel >= 5) {
      setScreenShake(true)
      setTimeout(() => setScreenShake(false), 100)
    }
    
    // Rage mode activation
    if (newRageLevel >= 8 && !rageMode) {
      setRageMode(true)
      setCurrentMessage("🔥 RAGE MODE ACTIVATED! 🔥")
    }
    
    // Update messages based on performance
    if (Math.random() < 0.1) { // 10% chance to update message
      if (cps > 8) {
        setCurrentMessage(MOTIVATIONAL_MESSAGES[Math.floor(Math.random() * MOTIVATIONAL_MESSAGES.length)])
      } else {
        setCurrentMessage(RAGE_MESSAGES[Math.floor(Math.random() * RAGE_MESSAGES.length)])
      }
    }
  }, [gameActive, clicks, cps, rageMode, achievements])

  // Calculate CPS
  const calculateCPS = useCallback(() => {
    const now = Date.now()
    const recentClicks = clickTimesRef.current.filter(time => now - time < 1000)
    const currentCps = recentClicks.length
    setCps(currentCps)
    
    if (currentCps > maxCps) {
      setMaxCps(currentCps)
    }
  }, [maxCps])

  // Reset game
  const resetGame = () => {
    setGameStarted(false)
    setGameActive(false)
    setClicks(0)
    setTimeLeft(10)
    setCps(0)
    setMaxCps(0)
    setRageLevel(0)
    setButtonSize(1)
    setButtonColor('bg-red-500')
    setCurrentMessage("CLICK TO UNLEASH YOUR RAGE!")
    setScreenShake(false)
    setRageMode(false)
    clickTimesRef.current = []
    
    if (gameTimerRef.current) clearInterval(gameTimerRef.current)
    if (cpsTimerRef.current) clearInterval(cpsTimerRef.current)
    if (rageTimerRef.current) clearInterval(rageTimerRef.current)
  }

  // Cleanup timers
  useEffect(() => {
    return () => {
      if (gameTimerRef.current) clearInterval(gameTimerRef.current)
      if (cpsTimerRef.current) clearInterval(cpsTimerRef.current)
      if (rageTimerRef.current) clearInterval(rageTimerRef.current)
    }
  }, [])

  // Get rage level name
  const getRageLevelName = () => {
    const levels = [
      "Calm", "Annoyed", "Irritated", "Angry", "Furious", 
      "Enraged", "Berserk", "Savage", "Demonic", "Godlike", 
      "Transcendent", "Ultimate", "Legendary"
    ]
    return levels[rageLevel] || "Legendary"
  }

  return (
    <div className={`min-h-screen transition-all duration-200 ${
      rageMode 
        ? 'bg-gradient-to-br from-red-900 via-red-800 to-black animate-pulse' 
        : screenShake 
        ? 'bg-gradient-to-br from-red-600 to-red-800 animate-bounce' 
        : 'bg-gradient-to-br from-red-500 to-red-700'
    } flex flex-col items-center justify-center p-4 ${screenShake ? 'animate-pulse' : ''}`}>
      
      {/* Achievement Notification */}
      {showAchievement && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-yellow-400 text-yellow-900 p-4 rounded-lg shadow-2xl z-50 animate-bounce border-4 border-yellow-600">
          <div className="text-center">
            <div className="text-3xl mb-2">{showAchievement.emoji}</div>
            <div className="font-bold text-lg">{showAchievement.name}</div>
            <div className="text-sm">{showAchievement.message}</div>
          </div>
        </div>
      )}
      
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-lg w-full relative overflow-hidden">
        
        {/* Rage Mode Overlay */}
        {rageMode && (
          <div className="absolute inset-0 bg-red-500 opacity-20 animate-pulse pointer-events-none"></div>
        )}
        
        {/* Header */}
        <div className="text-center mb-6 relative z-10">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">😡 RAGE CLICK</h1>
          <p className="text-gray-600 text-sm">Click as fast as you can in 10 seconds!</p>
        </div>

        {/* Game Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-red-100 p-3 rounded-lg text-center">
            <p className="text-sm text-red-600 font-semibold">CLICKS</p>
            <p className="text-3xl font-bold text-red-800">{clicks}</p>
          </div>
          
          <div className="bg-orange-100 p-3 rounded-lg text-center">
            <p className="text-sm text-orange-600 font-semibold">TIME LEFT</p>
            <p className="text-3xl font-bold text-orange-800">{timeLeft}s</p>
          </div>
          
          <div className="bg-yellow-100 p-3 rounded-lg text-center">
            <p className="text-sm text-yellow-600 font-semibold">CPS</p>
            <p className="text-2xl font-bold text-yellow-800">{cps}</p>
          </div>
          
          <div className="bg-purple-100 p-3 rounded-lg text-center">
            <p className="text-sm text-purple-600 font-semibold">RAGE LEVEL</p>
            <p className="text-lg font-bold text-purple-800">{getRageLevelName()}</p>
          </div>
        </div>

        {/* Message Display */}
        <div className="text-center mb-6">
          <p className={`text-lg font-bold transition-all duration-300 ${
            rageMode ? 'text-red-700 animate-pulse text-xl' : 'text-gray-700'
          }`}>
            {currentMessage}
          </p>
        </div>

        {/* The Rage Button */}
        {gameStarted && (
          <div className="text-center mb-6">
            <button
              onClick={handleClick}
              disabled={!gameActive}
              className={`
                ${buttonColor} hover:opacity-80 text-white font-bold rounded-full 
                transition-all duration-100 transform shadow-2xl border-4 border-white
                ${gameActive ? 'hover:scale-105 active:scale-95' : 'opacity-50 cursor-not-allowed'}
                ${rageMode ? 'animate-bounce shadow-red-500/50' : ''}
                ${screenShake ? 'animate-pulse' : ''}
              `}
              style={{
                fontSize: `${1.5 + buttonSize * 0.5}rem`,
                padding: `${0.8 + buttonSize * 0.2}rem ${1.5 + buttonSize * 0.3}rem`,
                transform: `scale(${buttonSize})`
              }}
            >
              {rageMode ? '🔥 RAGE CLICK! 🔥' : 'CLICK ME!'}
            </button>
          </div>
        )}

        {/* Game Controls */}
        {!gameStarted && (
          <div className="text-center mb-6">
            <button
              onClick={startGame}
              className="bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-8 rounded-lg transition-colors text-xl"
            >
              START RAGE CLICKING!
            </button>
          </div>
        )}

        {gameStarted && !gameActive && (
          <div className="text-center mb-6 space-y-3">
            <div className="bg-gray-100 p-4 rounded-lg">
              <h3 className="font-bold text-gray-800 mb-2">FINAL RAGE STATS</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>Total Clicks: <strong>{clicks}</strong></div>
                <div>Max CPS: <strong>{maxCps}</strong></div>
                <div>Rage Level: <strong>{getRageLevelName()}</strong></div>
                <div>Achievements: <strong>{achievements.length}</strong></div>
              </div>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={startGame}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
              >
                RAGE AGAIN!
              </button>
              <button
                onClick={resetGame}
                className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
              >
                RESET
              </button>
            </div>
          </div>
        )}

        {/* Best Scores */}
        {bestScore > 0 && (
          <div className="mb-6 bg-yellow-100 p-4 rounded-lg">
            <h3 className="font-bold text-yellow-800 mb-2">🏆 PERSONAL RECORDS</h3>
            <div className="grid grid-cols-2 gap-2 text-sm text-yellow-700">
              <div>Best Score: <strong>{bestScore}</strong></div>
              <div>Games Played: <strong>{totalGames}</strong></div>
            </div>
          </div>
        )}

        {/* Achievements */}
        {achievements.length > 0 && (
          <div className="mb-6">
            <h3 className="font-bold text-gray-800 mb-3">🏅 ACHIEVEMENTS ({achievements.length}/{ACHIEVEMENTS.length})</h3>
            <div className="grid grid-cols-2 gap-2">
              {ACHIEVEMENTS.map((achievement, index) => (
                <div
                  key={index}
                  className={`p-2 rounded text-center text-xs ${
                    achievements.includes(achievement.name)
                      ? 'bg-green-200 text-green-800'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  <div className="text-lg">{achievement.emoji}</div>
                  <div className="font-bold">{achievement.name}</div>
                  <div>{achievement.threshold} clicks</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Games */}
        {clickHistory.length > 0 && (
          <div className="mb-6">
            <h3 className="font-bold text-gray-800 mb-3">📊 RECENT RAGE SESSIONS</h3>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {clickHistory.slice(0, 5).map((game, index) => (
                <div key={index} className="bg-gray-100 p-2 rounded text-sm">
                  <div className="flex justify-between">
                    <span>{game.clicks} clicks</span>
                    <span>{game.cps} max CPS</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="text-center">
          <p className="text-gray-600 text-sm">
            🎯 Click as fast as possible in 10 seconds!<br/>
            🔥 Higher CPS = Higher rage level = Bigger button!
          </p>
        </div>

        {/* Rage Tips */}
        {!gameStarted && (
          <div className="mt-4 bg-red-50 p-3 rounded-lg">
            <h4 className="font-bold text-red-800 mb-2">💡 RAGE TIPS</h4>
            <ul className="text-xs text-red-700 space-y-1">
              <li>• Use multiple fingers for maximum clicking speed</li>
              <li>• Find your rhythm and maintain it</li>
              <li>• Don't let the rage messages distract you</li>
              <li>• Achieve 8+ CPS to enter RAGE MODE</li>
              <li>• Unlock all achievements to become a legend</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

export default App