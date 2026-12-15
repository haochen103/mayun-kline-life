import React from 'react';
import {Composition} from 'remotion';
import {MayunKlineLife} from './Main';
import {L} from './theme';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="MayunKlineLife"
      component={MayunKlineLife}
      durationInFrames={4260}
      fps={30}
      width={L.W}
      height={L.H}
    />
  </>
);