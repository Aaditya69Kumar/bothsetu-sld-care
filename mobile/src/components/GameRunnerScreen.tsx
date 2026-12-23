import React from 'react';
import { View } from 'react-native';
import { useStore } from '../store/useStore';
import { DyslexiaModule } from '../games/dyslexia/DyslexiaModule';
import { DysgraphiaModule } from '../games/dysgraphia/DysgraphiaModule';
import { DyscalculiaModule } from '../games/dyscalculia/DyscalculiaModule';

export default function GameRunnerScreen() {
  const {
    selectedGameCategory,
    user,
    selectedChildId,
    goBack,
    loadGamesSummary,
  } = useStore();

  const handleExit = () => {
    loadGamesSummary();
    goBack();
  };

  return (
    <View style={{ flex: 1 }}>
      {selectedGameCategory === 'dysgraphia' ? (
        <DysgraphiaModule
          user={user}
          childId={selectedChildId || ''}
          onExit={handleExit}
          onScoreUpdated={loadGamesSummary}
        />
      ) : selectedGameCategory === 'dyscalculia' ? (
        <DyscalculiaModule
          user={user}
          childId={selectedChildId || ''}
          onExit={handleExit}
          onScoreUpdated={loadGamesSummary}
        />
      ) : (
        <DyslexiaModule
          user={user}
          childId={selectedChildId || ''}
          onExit={handleExit}
          onScoreUpdated={loadGamesSummary}
        />
      )}
    </View>
  );
}
