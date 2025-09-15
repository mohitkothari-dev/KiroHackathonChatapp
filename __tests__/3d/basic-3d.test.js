/**
 * Basic 3D Components Test
 * Tests that 3D components can be imported and basic functionality works
 */

import Scene from '../../components/3d/Scene';
import Environment from '../../components/3d/Environment';
import useResponsiveCamera from '../../lib/useResponsiveCamera';
import performanceMonitor from '../../lib/performanceMonitor';

describe('3D Components Basic Tests', () => {
  it('Scene component can be imported', () => {
    expect(Scene).toBeDefined();
    expect(typeof Scene).toBe('function');
  });

  it('Environment component can be imported', () => {
    expect(Environment).toBeDefined();
    expect(typeof Environment).toBe('function');
  });

  it('useResponsiveCamera hook can be imported', () => {
    expect(useResponsiveCamera).toBeDefined();
    expect(typeof useResponsiveCamera).toBe('function');
  });

  it('performanceMonitor can be imported and has required methods', () => {
    expect(performanceMonitor).toBeDefined();
    expect(typeof performanceMonitor.start).toBe('function');
    expect(typeof performanceMonitor.stop).toBe('function');
    expect(typeof performanceMonitor.onQualityChange).toBe('function');
    expect(typeof performanceMonitor.getQualitySettings).toBe('function');
  });

  it('performanceMonitor can detect device capabilities', () => {
    const capabilities = performanceMonitor.constructor.detectDeviceCapabilities();
    expect(capabilities).toBeDefined();
    expect(typeof capabilities.tier).toBe('string');
    expect(typeof capabilities.webgl).toBe('boolean');
  });

  it('performanceMonitor returns quality settings', () => {
    const settings = performanceMonitor.getQualitySettings('medium');
    expect(settings).toBeDefined();
    expect(typeof settings.pixelRatio).toBe('number');
    expect(typeof settings.antialias).toBe('boolean');
    expect(typeof settings.shadows).toBe('boolean');
  });
});