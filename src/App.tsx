import React, { useState, useEffect, useCallback } from 'react';
import { ArrowUp, ArrowDown, Building2, AlertCircle } from 'lucide-react';

const FLOOR_COUNT = 5;
const TRAVEL_TIME = 2000; 

type Direction = 'up' | 'down' | null;

const ElevatorSimulator = () => {
  const [currentFloor, setCurrentFloor] = useState<number>(0);
  const [targetFloor, setTargetFloor] = useState<number | null>(null);
  const [isMoving, setIsMoving] = useState<boolean>(false);
  const [direction, setDirection] = useState<Direction>(null);
  const [queue, setQueue] = useState<number[]>([]);
  const [activeButtons, setActiveButtons] = useState<Set<number>>(new Set());

  const optimizeQueue = useCallback((requests: number[], current: number, dir: Direction): number[] => {
    if (requests.length === 0) return [];
    
    const sorted = Array.from(new Set(requests)).filter(f => f !== current).sort((a, b) => a - b);
    
    if (dir === 'up') {
      const above = sorted.filter(f => f > current);
      const below = sorted.filter(f => f < current);
      return [...above, ...below.reverse()];
    } else if (dir === 'down') {
      const below = sorted.filter(f => f < current).reverse();
      const above = sorted.filter(f => f > current);
      return [...below, ...above];
    }
    
  
    return sorted.sort((a, b) => 
      Math.abs(a - current) - Math.abs(b - current)
    );
  }, []);

  
  const requestFloor = useCallback((floor: number) => {
    if (floor === currentFloor && !isMoving) {
      return; 
    }
    
    setActiveButtons(prev => new Set(prev).add(floor));
    setQueue(prev => {
      if (prev.includes(floor)) return prev;
      return [...prev, floor];
    });
  }, [currentFloor, isMoving]);

 
  useEffect(() => {
    if (isMoving || queue.length === 0) return;

    const optimized = optimizeQueue(queue, currentFloor, direction);
    if (optimized.length === 0) {
      setDirection(null);
      return;
    }

    const next = optimized[0];
    setTargetFloor(next);
    setDirection(next > currentFloor ? 'up' : 'down');
    setIsMoving(true);

    
    setQueue(prev => prev.filter(f => f !== next));
  }, [queue, isMoving, currentFloor, direction, optimizeQueue]);


  useEffect(() => {
    if (!isMoving || targetFloor === null) return;

    const distance = Math.abs(targetFloor - currentFloor);
    const time = distance * TRAVEL_TIME;

    const timer = setTimeout(() => {
      setCurrentFloor(targetFloor);
      setActiveButtons(prev => {
        const next = new Set(prev);
        next.delete(targetFloor);
        return next;
      });
      setTargetFloor(null);
      setIsMoving(false);
    }, time);

    return () => clearTimeout(timer);
  }, [isMoving, targetFloor, currentFloor]);

  const getElevatorPosition = () => {
    if (!isMoving) return currentFloor;
    
    const progress = currentFloor;
    return progress;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-6xl mx-auto">
    
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Building2 className="w-10 h-10 text-blue-400" />
            <h1 className="text-4xl font-bold text-white">Smart Elevator System</h1>
          </div>
          <p className="text-slate-400">Intelligent floor routing with optimized pathfinding</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
       
          <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-8 border border-slate-700">
            <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
              Elevator Shaft
            </h2>
            
            <div className="relative bg-slate-900/50 rounded-xl p-4 border border-slate-700">
            
              {[...Array(FLOOR_COUNT)].map((_, idx) => {
                const floor = FLOOR_COUNT - 1 - idx;
                const isCurrentFloor = floor === currentFloor && !isMoving;
                
                return (
                  <div key={floor} className="relative mb-4 last:mb-0">
                    <div className={`flex items-center gap-4 p-4 rounded-lg transition-all duration-300 ${
                      isCurrentFloor ? 'bg-blue-500/20 border-2 border-blue-400' : 'bg-slate-800/30 border-2 border-slate-700'
                    }`}>
                      
                      <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-slate-700 flex items-center justify-center">
                        <span className="text-xl font-bold text-white">{floor}</span>
                      </div>

                    
                      <div className={`flex-grow transition-all duration-1000 ${
                        isCurrentFloor ? 'opacity-100' : 'opacity-0'
                      }`}>
                        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-3 shadow-lg shadow-blue-500/50">
                          <div className="flex items-center justify-between text-white">
                            <span className="font-semibold">🛗 Elevator</span>
                            {isMoving && (
                              <div className="flex items-center gap-2">
                                {direction === 'up' ? (
                                  <ArrowUp className="w-4 h-4 animate-bounce" />
                                ) : (
                                  <ArrowDown className="w-4 h-4 animate-bounce" />
                                )}
                                <span className="text-sm">Moving</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                   
                      <div className="flex flex-col gap-1">
                        {floor < FLOOR_COUNT - 1 && (
                          <button
                            onClick={() => requestFloor(floor)}
                            disabled={isCurrentFloor}
                            className={`p-2 rounded transition-all ${
                              activeButtons.has(floor) && direction === 'up'
                                ? 'bg-green-500 text-white'
                                : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                            } disabled:opacity-30`}
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                        )}
                        {floor > 0 && (
                          <button
                            onClick={() => requestFloor(floor)}
                            disabled={isCurrentFloor}
                            className={`p-2 rounded transition-all ${
                              activeButtons.has(floor) && direction === 'down'
                                ? 'bg-green-500 text-white'
                                : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                            } disabled:opacity-30`}
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

           
            <div className="mt-6 p-4 bg-slate-900/50 rounded-lg border border-slate-700">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-slate-400">Current Floor:</span>
                  <span className="ml-2 text-white font-bold text-lg">{currentFloor}</span>
                </div>
                <div>
                  <span className="text-slate-400">Status:</span>
                  <span className={`ml-2 font-bold ${isMoving ? 'text-yellow-400' : 'text-green-400'}`}>
                    {isMoving ? 'Moving' : 'Idle'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400">Direction:</span>
                  <span className="ml-2 text-white font-bold">
                    {direction ? direction.toUpperCase() : 'NONE'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400">Queue:</span>
                  <span className="ml-2 text-white font-bold">
                    {queue.length > 0 ? queue.join(', ') : 'Empty'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          
          <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-8 border border-slate-700">
            <h2 className="text-xl font-semibold text-white mb-6">Elevator Control Panel</h2>
            
         
            <div className="grid grid-cols-3 gap-4 mb-6">
              {[...Array(FLOOR_COUNT)].map((_, idx) => {
                const floor = FLOOR_COUNT - 1 - idx;
                const isActive = activeButtons.has(floor);
                const isCurrent = floor === currentFloor;
                
                return (
                  <button
                    key={floor}
                    onClick={() => requestFloor(floor)}
                    disabled={isCurrent && !isMoving}
                    className={`relative h-20 rounded-xl font-bold text-2xl transition-all duration-300 transform hover:scale-105 active:scale-95 ${
                      isCurrent && !isMoving
                        ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/50'
                        : isActive
                        ? 'bg-green-500 text-white shadow-lg shadow-green-500/50 animate-pulse'
                        : 'bg-slate-700 text-white hover:bg-slate-600'
                    } disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none`}
                  >
                    {floor}
                    {isCurrent && !isMoving && (
                      <div className="absolute top-2 right-2 w-2 h-2 bg-white rounded-full"></div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-6">
              <button
                onClick={() => {
                  requestFloor(4);
                  setTimeout(() => requestFloor(0), 200);
                  setTimeout(() => requestFloor(1), 400);
                  setTimeout(() => requestFloor(3), 600);
                }}
                className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-semibold hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg hover:shadow-purple-500/50"
              >
                Test Scenario: 4 → 0 → 1 → 3
              </button>
              
            </div>
          </div>
        </div>   
      </div>
    </div>
  );
};

export default ElevatorSimulator;