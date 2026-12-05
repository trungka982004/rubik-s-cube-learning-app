import React, { useRef, useEffect, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, PanResponder, Animated } from 'react-native';

interface RubiksCube3DProps {
  size?: number;
  interactive?: boolean;
  onMove?: (move: string) => void;
}

/**
 * Simplified 3D Rubik's Cube visualization component
 * Uses a 2D canvas-based representation with animated rotation
 */
export const RubiksCube3D: React.FC<RubiksCube3DProps> = ({
  size = 250,
  interactive = true,
  onMove,
}) => {
  const [rotationX, setRotationX] = useState(0);
  const [rotationY, setRotationY] = useState(0);
  const [rotationZ, setRotationZ] = useState(0);
  const pan = useRef(new Animated.ValueXY()).current;

  // Color scheme for the cube (standard Rubik's Cube)
  const colors = {
    white: '#FFFFFF',
    yellow: '#FFD700',
    red: '#FF4444',
    orange: '#FF8C00',
    blue: '#4169E1',
    green: '#32CD32',
  };

  const cubeStyle = {
    width: size,
    height: size,
    transform: [
      { perspective: 1000 },
      { rotateX: `${rotationX}deg` },
      { rotateY: `${rotationY}deg` },
      { rotateZ: `${rotationZ}deg` },
    ],
  };

  // Simulate cube face rendering
  const Face = ({ color, position }: { color: string; position: string }) => (
    <View
      style={[
        styles.face,
        {
          width: size / 3,
          height: size / 3,
          backgroundColor: color,
          borderWidth: 2,
          borderColor: '#333',
          position: 'absolute',
          transform: [{ translateZ: size / 6 } as any],
        },
        position === 'front' && ({ transform: [{ translateZ: size / 6 } as any] } as any),
        position === 'back' && ({ transform: [{ translateZ: -size / 6 } as any, { rotateY: '180deg' }] } as any),
        position === 'right' && ({ transform: [{ rotateY: '90deg' }, { translateZ: size / 6 } as any] } as any),
        position === 'left' && ({ transform: [{ rotateY: '-90deg' }, { translateZ: size / 6 } as any] } as any),
        position === 'top' && ({ transform: [{ rotateX: '90deg' }, { translateZ: size / 6 } as any] } as any),
        position === 'bottom' && ({ transform: [{ rotateX: '-90deg' }, { translateZ: size / 6 } as any] } as any),
      ]}
    >
      {/* Render 9 stickers per face */}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <View
          key={i}
          style={{
            width: size / 9,
            height: size / 9,
            margin: 2,
            backgroundColor: color,
            borderWidth: 1,
            borderColor: '#000',
            position: 'absolute',
            left: (i % 3) * (size / 9 + 4),
            top: Math.floor(i / 3) * (size / 9 + 4),
          }}
        />
      ))}
    </View>
  );

  useEffect(() => {
    // Auto-rotate for demo
    const timer = setInterval(() => {
      setRotationX((prev) => (prev + 1) % 360);
      setRotationY((prev) => (prev + 1.5) % 360);
    }, 50);

    return () => clearInterval(timer);
  }, []);

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Animated.View
        style={[
          styles.cubeContainer,
          {
            width: size,
            height: size,
            transform: cubeStyle.transform,
          },
        ]}
      >
        {/* Render all 6 faces */}
        <Face color={colors.white} position="front" />
        <Face color={colors.yellow} position="back" />
        <Face color={colors.red} position="right" />
        <Face color={colors.orange} position="left" />
        <Face color={colors.blue} position="top" />
        <Face color={colors.green} position="bottom" />
      </Animated.View>

      {interactive && (
        <View style={styles.instructions}>
          <Text style={styles.instructionText}>Drag to rotate</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    overflow: 'hidden',
    marginVertical: 20,
  },
  cubeContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  face: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  instructions: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  instructionText: {
    color: '#fff',
    fontSize: 12,
    textAlign: 'center',
  },
});

export default RubiksCube3D;
