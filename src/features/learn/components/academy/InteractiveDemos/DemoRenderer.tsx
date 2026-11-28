import React from 'react';
import type { InteractiveDemoType } from '../../../types/curriculum.types';
import { BinaryConverterDemo } from './BinaryConverterDemo';
import { AluArithmeticDemo } from './AluArithmeticDemo';
import { PipelineVisualizerDemo } from './PipelineVisualizerDemo';
import { InstructionFormatDemo } from './InstructionFormatDemo';
import { DatapathTransferDemo } from './DatapathTransferDemo';
import { CacheCalcDemo } from './CacheCalcDemo';
import { ClockPerformanceDemo } from './ClockPerformanceDemo';
import { LogicMaskingDemo } from './LogicMaskingDemo';
import { StackOperationsDemo } from './StackOperationsDemo';
import { CacheReplacementDemo } from './CacheReplacementDemo';
import { BranchPredictorDemo } from './BranchPredictorDemo';

interface DemoRendererProps {
  demoType?: InteractiveDemoType;
}

export const DemoRenderer: React.FC<DemoRendererProps> = ({ demoType }) => {
  if (!demoType) return null;

  switch (demoType) {
    case 'binary_converter':
      return <BinaryConverterDemo />;
    case 'alu_arithmetic':
      return <AluArithmeticDemo />;
    case 'datapath_transfer':
      return <DatapathTransferDemo />;
    case 'cache_calc':
      return <CacheCalcDemo />;
    case 'instruction_format':
    case 'isa_builder':
      return <InstructionFormatDemo />;
    case 'pipeline_visualizer':
    case 'pipeline_stepper':
      return <PipelineVisualizerDemo />;
    case 'clock_performance':
      return <ClockPerformanceDemo />;
    case 'logic_masking':
      return <LogicMaskingDemo />;
    case 'stack_operations':
      return <StackOperationsDemo />;
    case 'cache_replacement':
      return <CacheReplacementDemo />;
    case 'branch_predictor':
      return <BranchPredictorDemo />;
    default:
      return null;
  }
};
