import React from 'react';

const COLOR_CLASS = {
  blue: 'kr-pack-blue',
  purple: 'kr-pack-purple',
  rainbow: 'kr-pack-rainbow',
};

export default function CigarettePack({ color = 'blue', name, icon = '🚬' }) {
  return (
    <div className={`kr-pack ${COLOR_CLASS[color] || COLOR_CLASS.blue}`}>
      <div className="kr-pack-top" />
      <div className="kr-pack-body">
        <span className="kr-pack-emoji">{icon}</span>
        <span className="kr-pack-name">{name}</span>
      </div>
    </div>
  );
}