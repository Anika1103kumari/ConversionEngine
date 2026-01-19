/**
 * Conversion Routes
 */

import { Router } from 'express';
import { ConversionController } from '../controllers/conversionController';
import { PriceFetcherManager } from '../services/priceFetcher';
import { FiatRateFetcherManager } from '../services/fiatRateFetcher';

export const createConversionRoutes = (
  cryptoPriceFetcher: PriceFetcherManager,
  fiatRateFetcher: FiatRateFetcherManager
): Router => {
  const router = Router();
  const controller = new ConversionController(cryptoPriceFetcher, fiatRateFetcher);

  router.post('/convert', controller.convert);
  router.get('/coins', controller.getCoins);

  return router;
};
