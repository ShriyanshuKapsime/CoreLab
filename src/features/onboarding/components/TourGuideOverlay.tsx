import React, { useEffect, useCallback, useRef } from 'react';
import { useTourStore } from '../store/tourStore';
import { TourSpotlight } from './TourSpotlight';
import { TourTooltip } from './TourTooltip';
import { TourCompletionModal } from './TourCompletionModal';

export const TourGuideOverlay: React.FC = () => {
  const {
    isTourActive,
    activeTour,
    currentStepIndex,
    targetRect,
    isCompletedModalOpen,
    nextStep,
    prevStep,
    skipTour,
    closeCompletedModal,
    replayTour,
    setTargetRect,
  } = useTourStore();

  const retryTimeoutRef = useRef<number | null>(null);

  // Measure element bounding client rect
  const measureTarget = useCallback(() => {
    if (!isTourActive || !activeTour) return;
    const currentStep = activeTour.steps[currentStepIndex];
    if (!currentStep) return;

    const el = document.querySelector(currentStep.target);
    if (el) {
      const rect = el.getBoundingClientRect();
      setTargetRect(rect);
    } else {
      setTargetRect(null);
    }
  }, [isTourActive, activeTour, currentStepIndex, setTargetRect]);

  // Handle step change and element resolution
  useEffect(() => {
    if (!isTourActive || !activeTour) return;

    const currentStep = activeTour.steps[currentStepIndex];
    if (!currentStep) return;

    let isCancelled = false;

    const executeStep = async () => {
      if (currentStep.beforeStep) {
        await currentStep.beforeStep();
      }

      if (isCancelled) return;

      const tryResolve = (retryCount = 0) => {
        if (isCancelled) return;
        const el = document.querySelector(currentStep.target);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
          // Delay measurement slightly until smooth scroll finishes
          setTimeout(() => {
            if (!isCancelled) {
              const rect = el.getBoundingClientRect();
              setTargetRect(rect);
            }
          }, 180);
        } else if (retryCount < 2) {
          // Retry after a short delay in case content or tabs were just mounted
          retryTimeoutRef.current = window.setTimeout(() => {
            tryResolve(retryCount + 1);
          }, 200);
        } else {
          // Element truly unavailable -> fallback to centered spotlight without crashing
          setTargetRect(null);
        }
      };

      tryResolve();
    };

    executeStep();

    return () => {
      isCancelled = true;
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, [isTourActive, activeTour, currentStepIndex, setTargetRect]);

  // Reposition on window resize or scroll
  useEffect(() => {
    if (!isTourActive) return;

    let rafId: number;
    const handleScrollOrResize = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        measureTarget();
      });
    };

    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);

    return () => {
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      cancelAnimationFrame(rafId);
    };
  }, [isTourActive, measureTarget]);

  // Keyboard navigation: Escape to skip, ArrowRight / Enter to next, ArrowLeft to prev
  useEffect(() => {
    if (!isTourActive && !isCompletedModalOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isCompletedModalOpen) {
        if (e.key === 'Escape' || e.key === 'Enter') {
          closeCompletedModal();
        }
        return;
      }

      if (e.key === 'Escape') {
        skipTour();
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault();
        nextStep();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevStep();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isTourActive, isCompletedModalOpen, nextStep, prevStep, skipTour, closeCompletedModal]);

  if (isCompletedModalOpen && activeTour) {
    return (
      <TourCompletionModal
        tourTitle={activeTour.title}
        onRestart={replayTour}
        onClose={closeCompletedModal}
      />
    );
  }

  if (!isTourActive || !activeTour) return null;

  const currentStep = activeTour.steps[currentStepIndex];
  if (!currentStep) return null;

  return (
    <>
      <TourSpotlight
        targetRect={targetRect}
        padding={currentStep.spotlightPadding ?? 6}
        onBackdropClick={nextStep}
      />
      <TourTooltip
        step={currentStep}
        currentStepIndex={currentStepIndex}
        totalSteps={activeTour.steps.length}
        targetRect={targetRect}
        tourSubtitle={activeTour.subtitle}
        onNext={nextStep}
        onPrev={prevStep}
        onSkip={skipTour}
        onClose={skipTour}
      />
    </>
  );
};
