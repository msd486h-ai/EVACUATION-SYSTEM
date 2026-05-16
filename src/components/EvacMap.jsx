import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { ZoomIn, ZoomOut, Maximize2, Users, Flame, DoorOpen, ArrowRight } from 'lucide-react';

const ZOOM_LEVELS = [0.8, 1, 1.3, 1.6, 2];

export function EvacMap() {
  const [zoomIndex, setZoomIndex] = useState(1);
  const [activeFloor, setActiveFloor] = useState(1);
  const svgRef = useRef(null);

  const zoomIn = () => setZoomIndex(i => Math.min(i + 1, ZOOM_LEVELS.length - 1));
  const zoomOut = () => setZoomIndex(i => Math.max(i - 1, 0));

  return (
    <div className="glass-card overflow-hidden relative">
      {/* Toolbar */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
        <button onClick={zoomIn} className="glass-card p-2 hover:bg-white/10 transition" title="Zoom In">
          <ZoomIn size={16} className="text-text-secondary" />
        </button>
        <button onClick={zoomOut} className="glass-card p-2 hover:bg-white/10 transition" title="Zoom Out">
          <ZoomOut size={16} className="text-text-secondary" />
        </button>
        <button onClick={() => setZoomIndex(1)} className="glass-card p-2 hover:bg-white/10 transition" title="Reset">
          <Maximize2 size={16} className="text-text-secondary" />
        </button>
      </div>

      {/* Floor selector */}
      <div className="absolute top-3 right-3 z-10 flex gap-1">
        {[1, 2, 3].map(floor => (
          <button
            key={floor}
            onClick={() => setActiveFloor(floor)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition ${
              activeFloor === floor
                ? 'bg-accent-blue/20 text-accent-blue border border-accent-blue/40'
                : 'glass-card text-text-secondary hover:text-text-primary'
            }`}
          >
            Floor {floor}
          </button>
        ))}
      </div>

      {/* Map */}
      <div className="h-[500px] overflow-hidden bg-bg-primary/50">
        <motion.div
          animate={{ scale: ZOOM_LEVELS[zoomIndex] }}
          transition={{ duration: 0.3 }}
          className="w-full h-full"
        >
          <svg
            ref={svgRef}
            viewBox="0 0 600 500"
            className="w-full h-full"
            style={{ minHeight: 400 }}
          >
            <defs>
              {/* Fire zone glow */}
              <radialGradient id="fireGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FF4D4D" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#FF4D4D" stopOpacity="0" />
              </radialGradient>
              {/* Safe zone glow */}
              <radialGradient id="safeGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#00FF88" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#00FF88" stopOpacity="0" />
              </radialGradient>
              {/* Assembly glow */}
              <radialGradient id="assemblyGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFB020" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#FFB020" stopOpacity="0" />
              </radialGradient>
              {/* Arrow marker */}
              <marker id="arrowGreen" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
                <polygon points="0 0, 8 3, 0 6" fill="#00FF88" />
              </marker>
              <marker id="arrowRed" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
                <polygon points="0 0, 8 3, 0 6" fill="#FF4D4D" />
              </marker>
            </defs>

            {/* Building outline */}
            <rect x="40" y="40" width="520" height="420" rx="4" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />

            {/* Floor label */}
            <text x="55" y="65" fontSize="14" fill="#B0B7C3" fontWeight="600">Floor {activeFloor}</text>

            {/* Rooms */}
            {/* Room 1 - Fire Zone */}
            <rect x="50" y="80" width="160" height="120" rx="3" fill="rgba(255,77,77,0.08)" stroke="rgba(255,77,77,0.3)" strokeWidth="1.5" />
            <circle cx="130" cy="140" r="40" fill="url(#fireGlow)" />
            <text x="95" y="105" fontSize="11" fill="#FF4D4D" fontWeight="600">FIRE ZONE</text>
            <text x="100" y="165" fontSize="10" fill="#B0B7C3">Server Room</text>

            {/* Fire icon pulsing */}
            <g className="animate-blink">
              <circle cx="130" cy="135" r="6" fill="#FF4D4D" />
              <text x="130" y="139" fontSize="10" textAnchor="middle" fill="#fff">!</text>
            </g>

            {/* Room 2 - Safe */}
            <rect x="230" y="80" width="160" height="120" rx="3" fill="rgba(0,255,136,0.05)" stroke="rgba(0,255,136,0.2)" strokeWidth="1" />
            <text x="275" y="105" fontSize="11" fill="#00FF88" fontWeight="600">OFFICE AREA</text>
            <text x="280" y="165" fontSize="10" fill="#B0B7C3">Open Workspace</text>

            {/* User indicators */}
            <circle cx="280" cy="140" r="4" fill="#3B82F6" opacity="0.8">
              <animate attributeName="r" values="3;5;3" dur="2s" repeatCount="indefinite" />
            </circle>
            <circle cx="320" cy="150" r="4" fill="#3B82F6" opacity="0.8">
              <animate attributeName="r" values="3;5;3" dur="2.3s" repeatCount="indefinite" />
            </circle>
            <circle cx="300" cy="130" r="4" fill="#3B82F6" opacity="0.8">
              <animate attributeName="r" values="3;5;3" dur="1.8s" repeatCount="indefinite" />
            </circle>

            {/* Room 3 - Warning */}
            <rect x="410" y="80" width="140" height="120" rx="3" fill="rgba(255,176,32,0.08)" stroke="rgba(255,176,32,0.3)" strokeWidth="1.5" />
            <text x="435" y="105" fontSize="11" fill="#FFB020" fontWeight="600">KITCHEN</text>
            <text x="445" y="165" fontSize="10" fill="#B0B7C3">Break Room</text>

            {/* Room 4 - Corridor */}
            <rect x="50" y="220" width="500" height="60" rx="3" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
            <text x="270" y="255" fontSize="11" fill="#B0B7C3">Main Corridor</text>

            {/* Room 5 - Meeting Room */}
            <rect x="50" y="300" width="200" height="140" rx="3" fill="rgba(0,255,136,0.05)" stroke="rgba(0,255,136,0.15)" strokeWidth="1" />
            <text x="100" y="330" fontSize="11" fill="#00FF88" fontWeight="600">MEETING ROOM</text>
            <text x="110" y="390" fontSize="10" fill="#B0B7C3">Conference Hall</text>

            {/* Room 6 - Lobby */}
            <rect x="270" y="300" width="280" height="140" rx="3" fill="rgba(0,255,136,0.05)" stroke="rgba(0,255,136,0.15)" strokeWidth="1" />
            <text x="370" y="330" fontSize="11" fill="#00FF88" fontWeight="600">LOBBY</text>
            <text x="380" y="390" fontSize="10" fill="#B0B7C3">Reception Area</text>

            {/* Exits */}
            {/* North Exit */}
            <g>
              <circle cx="300" cy="55" r="12" fill="url(#safeGlow)" />
              <rect x="290" y="40" width="20" height="10" rx="2" fill="#00FF88" opacity="0.8" />
              <text x="300" y="33" fontSize="9" fill="#00FF88" textAnchor="middle" fontWeight="600">EXIT N</text>
            </g>

            {/* South Exit */}
            <g>
              <circle cx="300" cy="445" r="12" fill="url(#safeGlow)" />
              <rect x="290" y="450" width="20" height="10" rx="2" fill="#00FF88" opacity="0.8" />
              <text x="300" y="472" fontSize="9" fill="#00FF88" textAnchor="middle" fontWeight="600">EXIT S</text>
            </g>

            {/* East Exit */}
            <g>
              <circle cx="545" cy="250" r="12" fill="url(#safeGlow)" />
              <rect x="548" y="244" width="10" height="14" rx="2" fill="#00FF88" opacity="0.8" />
              <text x="567" y="254" fontSize="9" fill="#00FF88" fontWeight="600">EXIT E</text>
            </g>

            {/* West Exit (blocked) */}
            <g>
              <rect x="34" y="244" width="10" height="14" rx="2" fill="#FF4D4D" opacity="0.6" />
              <text x="12" y="254" fontSize="8" fill="#FF4D4D" fontWeight="600">BLOCKED</text>
            </g>

            {/* Assembly Point */}
            <g>
              <circle cx="545" cy="440" r="15" fill="url(#assemblyGlow)" />
              <circle cx="545" cy="440" r="8" fill="rgba(255,176,32,0.4)" stroke="#FFB020" strokeWidth="1.5" />
              <text x="545" y="444" fontSize="8" textAnchor="middle" fill="#FFB020" fontWeight="700">A</text>
              <text x="545" y="468" fontSize="9" fill="#FFB020" textAnchor="middle" fontWeight="600">ASSEMBLY</text>
            </g>

            {/* Evacuation Routes */}
            {/* Primary route - through corridor to South Exit */}
            <path
              d="M 280 170 L 280 220 L 300 250 L 300 450"
              fill="none"
              stroke="#00FF88"
              strokeWidth="3"
              strokeDasharray="8 4"
              markerEnd="url(#arrowGreen)"
              className="animate-route-flow"
              opacity="0.9"
            />

            {/* Secondary route - to East Exit */}
            <path
              d="M 350 170 L 350 220 L 400 250 L 540 250"
              fill="none"
              stroke="#00FF88"
              strokeWidth="2.5"
              strokeDasharray="6 4"
              markerEnd="url(#arrowGreen)"
              className="animate-route-flow"
              opacity="0.7"
            />

            {/* Danger path - through fire zone (blocked) */}
            <path
              d="M 130 170 L 130 220 L 130 250 L 50 250"
              fill="none"
              stroke="#FF4D4D"
              strokeWidth="2"
              strokeDasharray="4 6"
              opacity="0.5"
              strokeDashoffset="0"
            />

            {/* Sensors on map - 15 sensors: 3 temp, 6 flame, 6 smoke */}
            {/* Floor 1 Sensors */}
            <g>
              <circle cx="130" cy="120" r="5" fill="#FF4D4D" stroke="#0B0F19" strokeWidth="2">
                <animate attributeName="r" values="4;6;4" dur="1.5s" repeatCount="indefinite" />
              </circle>
              <text x="130" y="112" fontSize="7" textAnchor="middle" fill="#FF4D4D">T1</text>
            </g>
            <g>
              <circle cx="200" cy="100" r="4" fill="#FF4D4D" stroke="#0B0F19" strokeWidth="2">
                <animate attributeName="r" values="3;5;3" dur="1.8s" repeatCount="indefinite" />
              </circle>
              <text x="200" y="92" fontSize="7" textAnchor="middle" fill="#FF4D4D">F1</text>
            </g>
            <g>
              <circle cx="160" cy="160" r="4" fill="#FF4D4D" stroke="#0B0F19" strokeWidth="2">
                <animate attributeName="r" values="3;5;3" dur="2s" repeatCount="indefinite" />
              </circle>
              <text x="160" y="152" fontSize="7" textAnchor="middle" fill="#FF4D4D">S1</text>
            </g>
            <g>
              <circle cx="310" cy="140" r="5" fill="#00FF88" stroke="#0B0F19" strokeWidth="2" />
              <text x="310" y="132" fontSize="7" textAnchor="middle" fill="#00FF88">F2</text>
            </g>
            <g>
              <circle cx="350" cy="170" r="4" fill="#00FF88" stroke="#0B0F19" strokeWidth="2" />
              <text x="350" y="162" fontSize="7" textAnchor="middle" fill="#00FF88">S2</text>
            </g>
            {/* Kitchen area */}
            <g>
              <circle cx="480" cy="110" r="5" fill="#FFB020" stroke="#0B0F19" strokeWidth="2">
                <animate attributeName="r" values="4;5;4" dur="2s" repeatCount="indefinite" />
              </circle>
              <text x="480" y="102" fontSize="7" textAnchor="middle" fill="#FFB020">T2</text>
            </g>
            <g>
              <circle cx="450" cy="140" r="4" fill="#FFB020" stroke="#0B0F19" strokeWidth="2">
                <animate attributeName="r" values="3;5;3" dur="2.2s" repeatCount="indefinite" />
              </circle>
              <text x="450" y="132" fontSize="7" textAnchor="middle" fill="#FFB020">F3</text>
            </g>
            <g>
              <circle cx="500" cy="160" r="4" fill="#FFB020" stroke="#0B0F19" strokeWidth="2">
                <animate attributeName="r" values="3;5;3" dur="1.8s" repeatCount="indefinite" />
              </circle>
              <text x="500" y="152" fontSize="7" textAnchor="middle" fill="#FFB020">S3</text>
            </g>
            <g>
              <circle cx="420" cy="130" r="4" fill="#00FF88" stroke="#0B0F19" strokeWidth="2" />
              <text x="420" y="122" fontSize="7" textAnchor="middle" fill="#00FF88">F4</text>
            </g>
            <g>
              <circle cx="380" cy="160" r="4" fill="#00FF88" stroke="#0B0F19" strokeWidth="2" />
              <text x="380" y="152" fontSize="7" textAnchor="middle" fill="#00FF88">S4</text>
            </g>
            {/* Floor 2/3 Sensors (meeting room & lobby) */}
            <g>
              <circle cx="150" cy="370" r="5" fill="#00FF88" stroke="#0B0F19" strokeWidth="2" />
              <text x="150" y="362" fontSize="7" textAnchor="middle" fill="#00FF88">T3</text>
            </g>
            <g>
              <circle cx="100" cy="350" r="4" fill="#00FF88" stroke="#0B0F19" strokeWidth="2" />
              <text x="100" y="342" fontSize="7" textAnchor="middle" fill="#00FF88">F5</text>
            </g>
            <g>
              <circle cx="200" cy="400" r="4" fill="#00FF88" stroke="#0B0F19" strokeWidth="2" />
              <text x="200" y="392" fontSize="7" textAnchor="middle" fill="#00FF88">S5</text>
            </g>
            <g>
              <circle cx="400" cy="350" r="4" fill="#00FF88" stroke="#0B0F19" strokeWidth="2" />
              <text x="400" y="342" fontSize="7" textAnchor="middle" fill="#00FF88">F6</text>
            </g>
            <g>
              <circle cx="350" cy="400" r="4" fill="#00FF88" stroke="#0B0F19" strokeWidth="2" />
              <text x="350" y="392" fontSize="7" textAnchor="middle" fill="#00FF88">S6</text>
            </g>

            {/* Legend */}
            <g transform="translate(50, 470)">
              <circle cx="0" cy="0" r="4" fill="#00FF88" />
              <text x="10" y="4" fontSize="9" fill="#B0B7C3">Safe</text>
              <circle cx="50" cy="0" r="4" fill="#FFB020" />
              <text x="60" y="4" fontSize="9" fill="#B0B7C3">Warning</text>
              <circle cx="110" cy="0" r="4" fill="#FF4D4D" />
              <text x="120" y="4" fontSize="9" fill="#B0B7C3">Critical</text>
              <text x="170" y="4" fontSize="8" fill="#FF4D4D">T=Temp</text>
              <text x="210" y="4" fontSize="8" fill="#FF4D4D">F=Flame</text>
              <text x="255" y="4" fontSize="8" fill="#FF4D4D">S=Smoke</text>
              <circle cx="310" cy="0" r="4" fill="#3B82F6" />
              <text x="320" y="4" fontSize="9" fill="#B0B7C3">Occupant</text>
            </g>
          </svg>
        </motion.div>
      </div>
    </div>
  );
}
