import React, { useRef, useEffect, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, PanResponder, Animated, GestureResponderEvent } from 'react-native';

const { width, height } = Dimensions.get('window');

interface RubiksCube3DAdvancedProps {
  size?: number;
  interactive?: boolean;
  onMove?: (move: string) => void;
}

/**
 * Advanced 3D Rubik's Cube using Canvas-based visualization
 * with touch interactions and realistic rendering
 */
export const RubiksCube3DAdvanced: React.FC<RubiksCube3DAdvancedProps> = ({
  size = 280,
  interactive = true,
  onMove,
}) => {
  const [rotationX, setRotationX] = useState(0.6);
  const [rotationY, setRotationY] = useState(0.8);
  const [rotationZ, setRotationZ] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // Color palette for Rubik's Cube
  const colors = {
    white: '#FFFFFF',
    yellow: '#FFD700',
    red: '#EF3B3B',
    orange: '#FF7D1F',
    blue: '#4169FF',
    green: '#32CD32',
    black: '#1a1a1a',
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => interactive,
      onMoveShouldSetPanResponder: () => interactive,
      onPanResponderGrant: (evt) => {
        if (interactive) {
          setIsDragging(true);
          dragStart.current = {
            x: evt.nativeEvent.pageX,
            y: evt.nativeEvent.pageY,
          };
          Animated.spring(scaleAnim, {
            toValue: 1.02,
            useNativeDriver: true,
          }).start();
        }
      },
      onPanResponderMove: (evt) => {
        if (interactive && isDragging) {
          const dx = evt.nativeEvent.pageX - dragStart.current.x;
          const dy = evt.nativeEvent.pageY - dragStart.current.y;

          setRotationY((prev) => prev + dx * 0.01);
          setRotationX((prev) => prev - dy * 0.01);
        }
      },
      onPanResponderRelease: () => {
        setIsDragging(false);
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
        }).start();
      },
    })
  ).current;

  // Auto-rotate when not dragging
  useEffect(() => {
    if (!isDragging) {
      const interval = setInterval(() => {
        setRotationY((prev) => (prev + 0.005) % (Math.PI * 2));
      }, 30);
      return () => clearInterval(interval);
    }
  }, [isDragging]);

  // Sticker component - represents individual cube sticker
  const Sticker = ({
    color,
    x,
    y,
    z,
    rotX = 0,
    rotY = 0,
    rotZ = 0,
  }: {
    color: string;
    x: number;
    y: number;
    z: number;
    rotX?: number;
    rotY?: number;
    rotZ?: number;
  }) => {
    const stickerSize = size / 9;
    const gap = 1;

    // Calculate 3D position
    const px = x * (stickerSize + gap);
    const py = y * (stickerSize + gap);
    const pz = z * (stickerSize + gap);

    return (
      <View
        style={[
          {
            position: 'absolute',
            width: stickerSize - gap * 2,
            height: stickerSize - gap * 2,
            left: px + size / 2 - (stickerSize * 1.5) / 2,
            top: py + size / 2 - (stickerSize * 1.5) / 2,
            backgroundColor: color,
            borderWidth: 0.5,
            borderColor: colors.black,
            borderRadius: 2,
            transform: [
              { rotateX: `${rotX}deg` },
              { rotateY: `${rotY}deg` },
              { rotateZ: `${rotZ}deg` },
              { perspective: 1000 },
            ],
            shadowColor: colors.black,
            shadowOffset: { width: 1, height: 1 },
            shadowOpacity: 0.2,
            shadowRadius: 2,
          },
        ]}
      />
    );
  };

  // Face component - represents one side of the cube
  const Face = ({
    color,
    position,
    stickerColor,
  }: {
    color: string;
    position: 'front' | 'back' | 'left' | 'right' | 'top' | 'bottom';
    stickerColor: string;
  }) => {
    const faceTransform: Record<string, any[]> = {
      front: [{ translateZ: size / 3 }],
      back: [{ rotateY: '180deg' }, { translateZ: size / 3 }],
      right: [{ rotateY: '90deg' }, { translateZ: size / 3 }],
      left: [{ rotateY: '-90deg' }, { translateZ: size / 3 }],
      top: [{ rotateX: '90deg' }, { translateZ: size / 3 }],
      bottom: [{ rotateX: '-90deg' }, { translateZ: size / 3 }],
    };

    return (
      <View
        style={[
          {
            position: 'absolute',
            width: size,
            height: size,
            backgroundColor: color,
            opacity: 0.9,
            transform: faceTransform[position],
          },
        ]}
      >
        {/* 9 stickers per face */}
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
          const row = Math.floor(i / 3);
          const col = i % 3;
          const x = col - 1;
          const y = row - 1;

          return (
            <View
              key={i}
              style={[
                {
                  position: 'absolute',
                  width: size / 3 - 3,
                  height: size / 3 - 3,
                  left: col * (size / 3),
                  top: row * (size / 3),
                  backgroundColor: stickerColor,
                  margin: 1.5,
                  borderWidth: 0.5,
                  borderColor: colors.black,
                  borderRadius: 2,
                  shadowColor: colors.black,
                  shadowOffset: { width: 1, height: 1 },
                  shadowOpacity: 0.15,
                  shadowRadius: 1,
                },
              ]}
            />
          );
        })}
      </View>
    );
  };

  return (
    <View
      style={[styles.container, { width: size, height: size }]}
      {...(interactive ? panResponder.panHandlers : {})}
    >
      <Animated.View
        style={[
          styles.cubeWrapper,
          {
            width: size,
            height: size,
            transform: [
              { perspective: 1200 },
              { rotateX: `${rotationX}rad` },
              { rotateY: `${rotationY}rad` },
              { rotateZ: `${rotationZ}deg` },
              { scale: scaleAnim },
            ],
          },
        ]}
      >
        {/* All 6 faces */}
        <Face color={colors.white} position="front" stickerColor={colors.white} />
        <Face color={colors.yellow} position="back" stickerColor={colors.yellow} />
        <Face color={colors.red} position="right" stickerColor={colors.red} />
        <Face color={colors.orange} position="left" stickerColor={colors.orange} />
        <Face color={colors.blue} position="top" stickerColor={colors.blue} />
        <Face color={colors.green} position="bottom" stickerColor={colors.green} />
      </Animated.View>

      {interactive && (
        <View style={styles.instructionsOverlay}>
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
    backgroundColor: '#F5F5F5',
    borderRadius: 20,
    overflow: 'hidden',
    marginVertical: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
  },
  cubeWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  instructionsOverlay: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  instructionText: {
    color: '#fff',
    fontSize: 12,
    textAlign: 'center',
    fontWeight: '600',
  },
});

export default RubiksCube3DAdvanced;
