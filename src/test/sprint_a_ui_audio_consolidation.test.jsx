import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { cosmicAudio } from '../utils/cosmicAudioBus.js';
import { audioSystem } from '../chemistry-lab/logic/audio.js';
import { QUESTS, QUEST_CATEGORIES } from '../constants/quests.js';
import Goals from '../components/Goals.jsx';
import CosmicCommandBar from '../components/CosmicCommandBar.jsx';
import { useStore } from '../store.js';

describe('Sprint A — UI, Audio & Progression Consolidation', () => {
  beforeEach(() => {
    cosmicAudio.setMuted(false);
    audioSystem.setMuted(false);
    useStore.setState({
      simulationMode: 'campaign',
      isSandboxMode: false,
      currentView: 'hub',
    });
  });

  it('bridges global cosmicAudio mute state to Chemistry audioSystem and stops active loops', () => {
    const stopSpy = vi.spyOn(audioSystem, 'stopAllLoops');
    cosmicAudio.setMuted(true);
    expect(cosmicAudio.isMuted).toBe(true);
    expect(stopSpy).toHaveBeenCalled();
    cosmicAudio.setMuted(false);
    expect(cosmicAudio.isMuted).toBe(false);
    stopSpy.mockRestore();
  });

  it('includes ANATOMY, PLANETARY, and ENGINEERING quest categories and new Sprint A quests', () => {
    expect(QUEST_CATEGORIES.ANATOMY).toBe('Anatomy');
    expect(QUEST_CATEGORIES.PLANETARY).toBe('Planetary');
    expect(QUEST_CATEGORIES.ENGINEERING).toBe('Engineering');

    const ids = QUESTS.map((q) => q.id);
    expect(ids).toContain('eng_ultrapure_si');
    expect(ids).toContain('eng_n_doped_si');
    expect(ids).toContain('eng_half_adder_ic');
    expect(ids).toContain('plan_panspermia');
  });

  it('renders the unified Starship Log (Goals.jsx) with Voyage, Quests, and Milestones tabs', () => {
    render(<Goals />);
    expect(screen.getByText(/Starship Log/i)).toBeTruthy();
    const voyageTab = screen.getByRole('button', { name: /Voyage/i });
    const questsTab = screen.getByRole('button', { name: /Quests/i });
    const milestonesTab = screen.getByRole('button', { name: /Milestones/i });
    expect(voyageTab).toBeTruthy();
    expect(questsTab).toBeTruthy();
    expect(milestonesTab).toBeTruthy();

    fireEvent.click(milestonesTab);
    expect(screen.getAllByText(/The Big Bang/i).length).toBeGreaterThan(0);

    fireEvent.click(questsTab);
    expect(screen.getAllByText(/Engineering/i).length).toBeGreaterThan(0);
  });

  it('gates the ⚡ Seed shortcut in CosmicCommandBar behind Science Sandbox mode', () => {
    const { rerender } = render(<CosmicCommandBar />);
    expect(screen.queryByRole('button', { name: /Seed/i })).toBeNull();

    useStore.setState({ simulationMode: 'science_sandbox', isSandboxMode: true });
    rerender(<CosmicCommandBar />);
    expect(screen.getByRole('button', { name: /Seed/i })).toBeTruthy();
  });
});
