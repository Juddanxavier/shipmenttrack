/**
 * Normalizer Factory
 * Manages carrier-specific normalizers and provides a unified interface
 */

import { CarrierNormalizer, UnifiedTrackingResponse } from './normalizer';
import { DHLNormalizer } from './carriers/dhl-normalizer';
import { FedExNormalizer } from './carriers/fedex-normalizer';
import { UPSNormalizer } from './carriers/ups-normalizer';
import { USPSNormalizer } from './carriers/usps-normalizer';
import { AramexNormalizer } from './carriers/aramex-normalizer';
import { DPDNormalizer } from './carriers/dpd-normalizer';

export class TrackingNormalizerFactory {
  private static instance: TrackingNormalizerFactory;
  private normalizers: Map<string, CarrierNormalizer> = new Map();

  private constructor() {
    this.registerDefaultNormalizers();
  }

  public static getInstance(): TrackingNormalizerFactory {
    if (!TrackingNormalizerFactory.instance) {
      TrackingNormalizerFactory.instance = new TrackingNormalizerFactory();
    }
    return TrackingNormalizerFactory.instance;
  }

  /**
   * Register a new carrier normalizer
   */
  public registerNormalizer(normalizer: CarrierNormalizer): void {
    this.normalizers.set(normalizer.carrier.toLowerCase(), normalizer);
  }

  /**
   * Get a normalizer for a specific carrier
   */
  public getNormalizer(carrier: string): CarrierNormalizer | null {
    return this.normalizers.get(carrier.toLowerCase()) || null;
  }

  /**
   * Get all registered carriers
   */
  public getRegisteredCarriers(): string[] {
    return Array.from(this.normalizers.keys());
  }

  /**
   * Normalize a raw carrier response
   */
  public normalize(carrier: string, rawResponse: any): UnifiedTrackingResponse {
    const normalizer = this.getNormalizer(carrier);
    if (!normalizer) {
      throw new Error(`No normalizer found for carrier: ${carrier}`);
    }

    try {
      return normalizer.normalize(rawResponse);
    } catch (error) {
      console.error(`Error normalizing response for carrier ${carrier}:`, error);
      throw new Error(
        `Failed to normalize tracking data for ${carrier}: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  /**
   * Check if a carrier is supported
   */
  public isCarrierSupported(carrier: string): boolean {
    return this.normalizers.has(carrier.toLowerCase());
  }

  /**
   * Register default normalizers
   */
  private registerDefaultNormalizers(): void {
    this.registerNormalizer(new DHLNormalizer());
    this.registerNormalizer(new FedExNormalizer());
    this.registerNormalizer(new UPSNormalizer());
    this.registerNormalizer(new USPSNormalizer());
    this.registerNormalizer(new AramexNormalizer());
    this.registerNormalizer(new DPDNormalizer());
  }
}

// Export singleton instance for convenience
export const trackingNormalizer = TrackingNormalizerFactory.getInstance();
