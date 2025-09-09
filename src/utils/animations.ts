import {
  withTiming,
  withRepeat,
  withSequence,
  withDelay,
  Easing,
} from 'react-native-reanimated';

// 霓虹发光动画
export const createNeonGlowAnimation = () => {
  'worklet';
  return withRepeat(
    withSequence(
      withTiming(1, {
        duration: 2000,
        easing: Easing.inOut(Easing.ease),
      }),
      withTiming(0.3, {
        duration: 2000,
        easing: Easing.inOut(Easing.ease),
      })
    ),
    -1,
    false
  );
};

// 闪烁动画
export const createFlickerAnimation = () => {
  'worklet';
  return withRepeat(
    withSequence(
      withTiming(0.2, {
        duration: 100,
        easing: Easing.linear,
      }),
      withTiming(1, {
        duration: 100,
        easing: Easing.linear,
      }),
      withTiming(0.8, {
        duration: 50,
        easing: Easing.linear,
      }),
      withTiming(1, {
        duration: 200,
        easing: Easing.linear,
      }),
      withDelay(Math.random() * 2000 + 1000, withTiming(1, { duration: 0 }))
    ),
    -1,
    false
  );
};

// 打字机动画
export const createTypewriterAnimation = (textLength: number) => {
  'worklet';
  return withTiming(textLength, {
    duration: textLength * 100,
    easing: Easing.linear,
  });
};

// 脉冲动画
export const createPulseAnimation = () => {
  'worklet';
  return withRepeat(
    withSequence(
      withTiming(1.2, {
        duration: 800,
        easing: Easing.inOut(Easing.ease),
      }),
      withTiming(1, {
        duration: 800,
        easing: Easing.inOut(Easing.ease),
      })
    ),
    -1,
    false
  );
};

// 故障效果动画
export const createGlitchAnimation = () => {
  'worklet';
  return withRepeat(
    withSequence(
      withTiming(Math.random() * 4 - 2, {
        duration: 50,
        easing: Easing.linear,
      }),
      withTiming(0, {
        duration: 50,
        easing: Easing.linear,
      }),
      withDelay(
        Math.random() * 2000 + 500,
        withTiming(0, { duration: 0 })
      )
    ),
    -1,
    false
  );
};

// 浮动动画
export const createFloatAnimation = () => {
  'worklet';
  return withRepeat(
    withSequence(
      withTiming(10, {
        duration: 3000,
        easing: Easing.inOut(Easing.sin),
      }),
      withTiming(-10, {
        duration: 3000,
        easing: Easing.inOut(Easing.sin),
      })
    ),
    -1,
    false
  );
};

// 旋转动画
export const createRotateAnimation = () => {
  'worklet';
  return withRepeat(
    withTiming(360, {
      duration: 10000,
      easing: Easing.linear,
    }),
    -1,
    false
  );
};

// 缩放动画
export const createScaleAnimation = () => {
  'worklet';
  return withRepeat(
    withSequence(
      withTiming(1.1, {
        duration: 1500,
        easing: Easing.inOut(Easing.ease),
      }),
      withTiming(0.9, {
        duration: 1500,
        easing: Easing.inOut(Easing.ease),
      })
    ),
    -1,
    false
  );
};

// 弹跳动画
export const createBounceAnimation = () => {
  'worklet';
  return withRepeat(
    withSequence(
      withTiming(1.3, {
        duration: 300,
        easing: Easing.out(Easing.back(1.7)),
      }),
      withTiming(1, {
        duration: 300,
        easing: Easing.inOut(Easing.ease),
      }),
      withDelay(2000, withTiming(1, { duration: 0 }))
    ),
    -1,
    false
  );
};

// 摇摆动画
export const createShakeAnimation = () => {
  'worklet';
  return withRepeat(
    withSequence(
      withTiming(5, {
        duration: 100,
        easing: Easing.linear,
      }),
      withTiming(-5, {
        duration: 100,
        easing: Easing.linear,
      }),
      withTiming(3, {
        duration: 100,
        easing: Easing.linear,
      }),
      withTiming(-3, {
        duration: 100,
        easing: Easing.linear,
      }),
      withTiming(0, {
        duration: 100,
        easing: Easing.linear,
      }),
      withDelay(3000, withTiming(0, { duration: 0 }))
    ),
    -1,
    false
  );
};

// 渐变颜色动画
export const createColorAnimation = () => {
  'worklet';
  return withRepeat(
    withSequence(
      withTiming(1, {
        duration: 2000,
        easing: Easing.inOut(Easing.ease),
      }),
      withTiming(0, {
        duration: 2000,
        easing: Easing.inOut(Easing.ease),
      })
    ),
    -1,
    false
  );
};

// 呼吸动画
export const createBreathingAnimation = () => {
  'worklet';
  return withRepeat(
    withSequence(
      withTiming(0.7, {
        duration: 2500,
        easing: Easing.inOut(Easing.sin),
      }),
      withTiming(1, {
        duration: 2500,
        easing: Easing.inOut(Easing.sin),
      })
    ),
    -1,
    false
  );
};

// 波浪动画
export const createWaveAnimation = (delay: number = 0) => {
  'worklet';
  return withDelay(
    delay,
    withRepeat(
      withSequence(
        withTiming(1, {
          duration: 1000,
          easing: Easing.inOut(Easing.sin),
        }),
        withTiming(0.3, {
          duration: 1000,
          easing: Easing.inOut(Easing.sin),
        })
      ),
      -1,
      false
    )
  );
};

// 电流效果动画
export const createElectricAnimation = () => {
  'worklet';
  return withRepeat(
    withSequence(
      withTiming(1, {
        duration: 50,
        easing: Easing.linear,
      }),
      withTiming(0.1, {
        duration: 30,
        easing: Easing.linear,
      }),
      withTiming(1, {
        duration: 80,
        easing: Easing.linear,
      }),
      withTiming(0.3, {
        duration: 40,
        easing: Easing.linear,
      }),
      withTiming(1, {
        duration: 60,
        easing: Easing.linear,
      }),
      withDelay(Math.random() * 1000 + 500, withTiming(1, { duration: 0 }))
    ),
    -1,
    false
  );
};