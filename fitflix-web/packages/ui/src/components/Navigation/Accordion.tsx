"use client";

import * as React from 'react';
import MuiAccordion, { type AccordionProps as MuiAccordionProps } from '@mui/material/Accordion';
import MuiAccordionSummary, { type AccordionSummaryProps as MuiAccordionSummaryProps } from '@mui/material/AccordionSummary';
import MuiAccordionDetails, { type AccordionDetailsProps as MuiAccordionDetailsProps } from '@mui/material/AccordionDetails';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

export interface AccordionProps extends MuiAccordionProps {}
export interface AccordionSummaryProps extends MuiAccordionSummaryProps {}
export interface AccordionDetailsProps extends MuiAccordionDetailsProps {}

// Theme-aware borders, accent border on expand handled via componentOverrides
export const Accordion = React.forwardRef<HTMLDivElement, AccordionProps>(
  function Accordion(props, ref) {
    return <MuiAccordion ref={ref} disableGutters elevation={0} {...props} />;
  }
);

export const AccordionSummary = React.forwardRef<HTMLDivElement, AccordionSummaryProps>(
  function AccordionSummary(props, ref) {
    return <MuiAccordionSummary ref={ref} expandIcon={<ExpandMoreIcon />} {...props} />;
  }
);

export const AccordionDetails = React.forwardRef<HTMLDivElement, AccordionDetailsProps>(
  function AccordionDetails(props, ref) {
    return <MuiAccordionDetails ref={ref} {...props} />;
  }
);
