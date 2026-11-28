import React from 'react';
import type { DiagramType } from '../../../types/curriculum.types';
import { FunctionalUnitsSvg } from './FunctionalUnitsSvg';
import { HarvardVsVonNeumannSvg } from './HarvardVsVonNeumannSvg';
import { CpuInternalArchitectureSvg } from './CpuInternalArchitectureSvg';
import { SingleBusDatapathSvg } from './SingleBusDatapathSvg';
import { RegisterFileSvg } from './RegisterFileSvg';
import { NumberSystemsSvg } from './NumberSystemsSvg';
import { LogicGatesSvg } from './LogicGatesSvg';
import { FullAdderSvg } from './FullAdderSvg';
import { InstructionFormatSvg } from './InstructionFormatSvg';
import { MemoryHierarchyPyramidSvg } from './MemoryHierarchyPyramidSvg';
import { CacheOrganisationSvg } from './CacheOrganisationSvg';
import { PipelineTimingSvg } from './PipelineTimingSvg';
import { PipelineHazardsSvg } from './PipelineHazardsSvg';
import { FetchDecodeExecuteFlowchartSvg } from './FetchDecodeExecuteFlowchartSvg';

interface DiagramRendererProps {
  diagramType?: DiagramType;
}

export const DiagramRenderer: React.FC<DiagramRendererProps> = ({ diagramType }) => {
  if (!diagramType) return null;

  switch (diagramType) {
    case 'functional_units':
      return <FunctionalUnitsSvg />;
    case 'harvard_vs_von_neumann':
      return <HarvardVsVonNeumannSvg />;
    case 'cpu_architecture':
    case 'cpu_internal_architecture':
      return <CpuInternalArchitectureSvg />;
    case 'single_bus_datapath':
      return <SingleBusDatapathSvg />;
    case 'register_file':
      return <RegisterFileSvg />;
    case 'number_systems':
      return <NumberSystemsSvg />;
    case 'logic_gates':
      return <LogicGatesSvg />;
    case 'full_adder':
      return <FullAdderSvg />;
    case 'instruction_format':
      return <InstructionFormatSvg />;
    case 'memory_hierarchy':
      return <MemoryHierarchyPyramidSvg />;
    case 'cache_organisation':
      return <CacheOrganisationSvg />;
    case 'fetch_decode_execute':
      return <FetchDecodeExecuteFlowchartSvg />;
    case 'pipeline_stages':
    case 'pipeline_timing':
      return <PipelineTimingSvg />;
    case 'pipeline_hazards':
      return <PipelineHazardsSvg />;
    default:
      return null;
  }
};
