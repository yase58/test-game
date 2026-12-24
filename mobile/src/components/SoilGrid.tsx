import { memo, useEffect, useState } from 'react';
import { PanResponder, StyleSheet, Text, View } from 'react-native';

import { grain, GRID_COLS, GRID_ROWS, inRect } from '../game/brush';
import { BrushController } from '../game/brushController';
import type { Layer, LayerPhase } from '../game/types';
import { feel } from '../feedback';
import { colors, shade } from '../theme';

interface Props {
  layer: Layer;
  phase: LayerPhase;
  nearReached: boolean;
  cellSize: number;
  onStroke: () => void;
  onNear: () => void;
  onExposed: () => void;
}

const Cell = memo(function Cell(props: { left: number; top: number; size: number; color: string }) {
  return (
    <View
      style={{
        position: 'absolute',
        left: props.left,
        top: props.top,
        width: props.size + 0.5,
        height: props.size + 0.5,
        backgroundColor: props.color,
      }}
    />
  );
});

/** The dig square. The parent remounts it per layer (key = layer id). */
export function SoilGrid({ layer, phase, nearReached, cellSize, onStroke, onNear, onExposed }: Props) {
  const [controller] = useState(() => new BrushController());
  const [cleared, setCleared] = useState<Uint8Array>(() => new Uint8Array(GRID_COLS * GRID_ROWS));
  const [responder] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (evt) => controller.grant(evt.nativeEvent.locationX, evt.nativeEvent.locationY),
      onPanResponderMove: (evt) => controller.move(evt.nativeEvent.locationX, evt.nativeEvent.locationY),
      onPanResponderRelease: () => controller.release(),
      onPanResponderTerminate: () => controller.release(),
    }),
  );

  useEffect(() => {
    let lastGrain = 0;
    controller.bind({
      layer,
      phase,
      cellSize,
      onStroke: (overdig) => {
        if (overdig) feel.overdig();
        onStroke();
      },
      onNear: () => {
        feel.edge();
        onNear();
      },
      onExposed: () => {
        feel.exposed();
        onExposed();
      },
      onGrain: () => {
        const now = Date.now();
        if (now - lastGrain > 90) {
          lastGrain = now;
          feel.grain();
        }
      },
      onChange: setCleared,
    });
    controller.recheck();
  }, [controller, layer, phase, cellSize, onStroke, onNear, onExposed]);

  const width = cellSize * GRID_COLS;
  const height = cellSize * GRID_ROWS;
  const r = layer.findRect;
  const showFind = nearReached || phase === 'exposed' || phase === 'resolved';

  const cells = [];
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const i = row * GRID_COLS + col;
      if (cleared[i]) continue;
      // Grain shifts colour over the find once the first edge has shown.
      const base = nearReached && inRect(col, row, r) ? layer.nearColor : layer.soilColor;
      cells.push(
        <Cell
          key={i}
          left={col * cellSize}
          top={row * cellSize}
          size={cellSize}
          color={shade(base, (grain(i) - 0.5) * 0.12)}
        />,
      );
    }
  }

  return (
    <View
      style={[styles.frame, { width: width + 4, height: height + 4 }]}
      accessibilityLabel={`Kazı karesi: ${layer.soilName}`}
    >
      <View style={{ width, height }} {...responder.panHandlers}>
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <View style={[StyleSheet.absoluteFill, { backgroundColor: shade(layer.soilColor, -0.25) }]} />
          <View
            style={[
              styles.find,
              {
                left: r.col * cellSize,
                top: r.row * cellSize,
                width: r.cols * cellSize,
                height: r.rows * cellSize,
                backgroundColor: layer.findColor,
              },
            ]}
          >
            {showFind && (
              <Text style={styles.findText} numberOfLines={4}>
                {layer.findLook}
              </Text>
            )}
          </View>
          {cells}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 6,
    overflow: 'hidden',
    alignSelf: 'center',
  },
  find: {
    position: 'absolute',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  findText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowRadius: 3,
  },
});
