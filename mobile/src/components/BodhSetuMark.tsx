import React from 'react';
import Svg, { Defs, G, LinearGradient, Path, Rect, Stop, Line } from 'react-native-svg';

interface BodhSetuMarkProps {
  size?: number;
  showTile?: boolean;
}

export default function BodhSetuMark({
  size = 48,
  showTile = true,
}: BodhSetuMarkProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <LinearGradient id="bsBg" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#FDF1E8" />
          <Stop offset="100%" stopColor="#FBE5D6" />
        </LinearGradient>
        <LinearGradient id="bsLotus" x1="0.5" y1="0" x2="0.5" y2="1">
          <Stop offset="0%" stopColor="#F7BE9E" />
          <Stop offset="55%" stopColor="#DA8A7A" />
          <Stop offset="100%" stopColor="#A66D69" />
        </LinearGradient>
        <LinearGradient id="bsBridge" x1="0" y1="0.8" x2="1" y2="0.2">
          <Stop offset="0%" stopColor="#215B68" />
          <Stop offset="28%" stopColor="#326B74" />
          <Stop offset="50%" stopColor="#AD776C" />
          <Stop offset="72%" stopColor="#326B74" />
          <Stop offset="100%" stopColor="#215B68" />
        </LinearGradient>
        <LinearGradient id="bsRail" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0%" stopColor="#A76D64" />
          <Stop offset="50%" stopColor="#C88A77" />
          <Stop offset="100%" stopColor="#A76D64" />
        </LinearGradient>
        <LinearGradient id="bsHand" x1="0.5" y1="0" x2="0.5" y2="1">
          <Stop offset="0%" stopColor="#F5C2A2" />
          <Stop offset="55%" stopColor="#E69A7B" />
          <Stop offset="100%" stopColor="#D37A62" />
        </LinearGradient>
        <LinearGradient id="bsStar" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#F3C99C" />
          <Stop offset="100%" stopColor="#DF9C79" />
        </LinearGradient>
      </Defs>

      {showTile ? (
        <Rect x="0" y="0" width="200" height="200" rx="44" fill="url(#bsBg)" />
      ) : null}

      {/* Sparkles */}
      <Path
        d="M44,57 L46.2,62.8 L52,65 L46.2,67.2 L44,73 L41.8,67.2 L36,65 L41.8,62.8 Z"
        fill="url(#bsStar)"
      />
      <Path
        d="M150,25 L153,32.5 L160.5,35.5 L153,38.5 L150,46 L147,38.5 L139.5,35.5 L147,32.5 Z"
        fill="url(#bsStar)"
      />
      <Path
        d="M159,56 L161.2,61.8 L167,64 L161.2,66.2 L159,72 L156.8,66.2 L151,64 L156.8,61.8 Z"
        fill="url(#bsStar)"
      />

      {/* Lotus */}
      <G fill="url(#bsLotus)">
        <Path d="M100,22 C110,36 111,56 100,68 C89,56 90,36 100,22 Z" />
        <Path d="M96,69 C84,60 77,42 82,27 C91,36 96,52 96,69 Z" />
        <Path d="M104,69 C116,60 123,42 118,27 C109,36 104,52 104,69 Z" />
        <Path d="M93,71 C77,67 65,53 66,37 C77,43 87,56 93,71 Z" />
        <Path d="M107,71 C123,67 135,53 134,37 C123,43 113,56 107,71 Z" />
        <Path d="M91,74 C75,75 61,68 57,54 C69,56 82,64 91,74 Z" />
        <Path d="M109,74 C125,75 139,68 143,54 C131,56 118,64 109,74 Z" />
      </G>

      {/* Bridge Railings & Balusters */}
      <Path
        d="M44,104 Q100,74 156,104"
        fill="none"
        stroke="url(#bsRail)"
        strokeWidth={3.2}
        strokeLinecap="round"
      />
      <Path
        d="M44,113 Q100,83 156,113"
        fill="none"
        stroke="url(#bsRail)"
        strokeWidth={3.4}
        strokeLinecap="round"
      />
      <G stroke="url(#bsRail)" strokeWidth={2.6} strokeLinecap="round">
        <Line x1="58" y1="97" x2="58" y2="106" />
        <Line x1="79" y1="90" x2="79" y2="99" />
        <Line x1="100" y1="89" x2="100" y2="98" />
        <Line x1="121" y1="90" x2="121" y2="99" />
        <Line x1="142" y1="97" x2="142" y2="106" />
      </G>

      {/* Arched Bridge Body */}
      <Path
        d="M45,115 Q100,85 155,115 L155,127 L132,140 A32,26 0 0,0 68,140 L45,127 Z"
        fill="url(#bsBridge)"
      />

      {/* Left Cradling Hand */}
      <Path
        d="M62,184 L62,168 C62,160 51,153 41,143 C29,130 25,112 27,89 C27.5,84 31.5,84 32,89 L32,110 C32,96 34,84 36,82 C38.5,80 41,83 41,91 L40,113 C41,100 44,90 46,90 C48.5,90 50,96 49,112 C49,119 52,124 58,129 C65,134 74,141 85,149 C90,153 93,158 93,167 L93,184 Z"
        fill="url(#bsHand)"
      />
      <Path
        d="M44,121 C51,132 64,141 79,150"
        fill="none"
        stroke="#FCECE1"
        strokeWidth={2.2}
        strokeLinecap="round"
      />

      {/* Right Cradling Hand */}
      <Path
        d="M138,184 L138,168 C138,160 149,153 159,143 C171,130 175,112 173,89 C172.5,84 168.5,84 168,89 L168,110 C168,96 166,84 164,82 C161.5,80 159,83 159,91 L160,113 C159,100 156,90 154,90 C151.5,90 150,96 151,112 C151,119 148,124 142,129 C135,134 126,141 115,149 C110,153 107,158 107,167 L107,184 Z"
        fill="url(#bsHand)"
      />
      <Path
        d="M156,121 C149,132 136,141 121,150"
        fill="none"
        stroke="#FCECE1"
        strokeWidth={2.2}
        strokeLinecap="round"
      />
    </Svg>
  );
}
