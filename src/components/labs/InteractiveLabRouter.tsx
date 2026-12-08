import React from 'react';
import { LabId } from '../../types/curriculum';
import { ArchitectureExplorerLab } from './ArchitectureExplorerLab';
import { AttentionLab } from './AttentionLab';
import { BpttExplorerLab } from './BpttExplorerLab';
import { ForecastingLab } from './ForecastingLab';
import { GruCellLab } from './GruCellLab';
import { HiddenStateExplorerLab } from './HiddenStateExplorerLab';
import { LstmCellLab } from './LstmCellLab';
import { RnnUnrollingLab } from './RnnUnrollingLab';

interface InteractiveLabRouterProps {
  labId: LabId;
  forceDesktopLayout?: boolean;
}

export const InteractiveLabRouter: React.FC<InteractiveLabRouterProps> = ({
  labId,
  forceDesktopLayout = false,
}) => {
  switch (labId) {
    case 'rnn-unrolling':
      return <RnnUnrollingLab forceDesktopLayout={forceDesktopLayout} />;
    case 'hidden-state-explorer':
      return <HiddenStateExplorerLab forceDesktopLayout={forceDesktopLayout} />;
    case 'bptt-explorer':
      return <BpttExplorerLab forceDesktopLayout={forceDesktopLayout} />;
    case 'lstm-cell':
      return <LstmCellLab forceDesktopLayout={forceDesktopLayout} />;
    case 'gru-cell':
      return <GruCellLab forceDesktopLayout={forceDesktopLayout} />;
    case 'attention-lab':
      return <AttentionLab forceDesktopLayout={forceDesktopLayout} />;
    case 'forecasting-lab':
      return <ForecastingLab forceDesktopLayout={forceDesktopLayout} />;
    case 'architecture-explorer':
      return <ArchitectureExplorerLab forceDesktopLayout={forceDesktopLayout} />;
  }
};
