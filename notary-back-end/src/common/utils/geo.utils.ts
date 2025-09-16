import type { IGeoFeature } from '@interfaces/IOpenRoute';
import type { UserEntity } from '@modules/user/user.entity';
import { getDirection, searchLocation } from '@shared/services/openroute.service';
import type { Redis } from 'ioredis';

import { normalizeString } from './string.utils';

export const getBestCoordinate = (features: IGeoFeature[]): number[] | null => {
  let maxConfidence = 0;
  let bestCoordinate = null;
  features.forEach((feature) => {
    if (feature.properties.confidence > maxConfidence) {
      bestCoordinate = feature.geometry.coordinates;
      maxConfidence = feature.properties.confidence;
    }
  });
  return bestCoordinate;
};

export const sortDistanceAvailable = (notaryEntities: UserEntity[]): UserEntity[] => {
  // priority
  // 1. available (isAvailable = true) -> (isBusy = false|null)
  // 2. distance (closest => further) -> null

  // sort available
  const sortedEntities = notaryEntities.sort((a, b) => (b.isAvailable ? 1 : 0) - (a.isAvailable ? 1 : 0));

  const ind = sortedEntities.findIndex((se) => !se.isAvailable);

  const sortFunction = (a: UserEntity, b: UserEntity) =>
    (a.transactionDistance || Number.MAX_SAFE_INTEGER) - (b.transactionDistance || Number.MAX_SAFE_INTEGER);

  return [...sortedEntities.slice(0, ind).sort(sortFunction), ...sortedEntities.slice(ind).sort(sortFunction)];
};

export const formatCoordinateRedis = (coordinate: number[]): string =>
  `${coordinate[0].toFixed(3)}-${coordinate[1].toFixed(3)}`;

export const getDistanceKeyRedis = (from: number[], to: number[]): string =>
  `distance:${formatCoordinateRedis(from)}:${formatCoordinateRedis(to)}`;

export const getLocationCoordinateKeyRedis = (address: string): string => `location_coordinate:${address}`;

// return meters
export function coordinatesDistance(c1: number[], c2: number[]): number {
  const [lon1, lat1] = c1;
  const [lon2, lat2] = c2;
  if (lat1 === lat2 && lon1 === lon2) {
    return 0;
  }
  const radLat1 = (Math.PI * lat1) / 180;
  const radLat2 = (Math.PI * lat2) / 180;
  const theta = lon1 - lon2;
  const radTheta = (Math.PI * theta) / 180;
  let dist = Math.sin(radLat1) * Math.sin(radLat2) + Math.cos(radLat1) * Math.cos(radLat2) * Math.cos(radTheta);
  if (dist > 1) {
    dist = 1;
  }
  dist = Math.acos(dist);
  dist = (dist * 180) / Math.PI;
  dist = dist * 60 * 1.1515;
  return dist * 1.609344 * 1000;
}

/**
 * used to get coordinate of address, redis is used to optimize speed searching
 * @param address string
 * @param redis redis client
 * @returns null | [long, lat]
 */
export async function getCoordinate(address: string, redis?: Redis) {
  try {
    address = normalizeString(address);
    let coordinate: any = null;
    const redisLocationCoordinateStr = redis ? await redis.get(getLocationCoordinateKeyRedis(address)) : null;
    if (typeof redisLocationCoordinateStr === 'string') {
      coordinate = JSON.parse(redisLocationCoordinateStr);
    } else {
      const geoProfile = (await searchLocation(address)).data;
      if (!Object.prototype.hasOwnProperty.call(geoProfile, 'features')) {
        // search with no results
        return null;
      }
      coordinate = getBestCoordinate(geoProfile.features);
      if (coordinate === null) {
        // search with no results
        return null;
      }
      void redis?.set(getLocationCoordinateKeyRedis(address), JSON.stringify(coordinate));
    }
    return coordinate;
  } catch (err) {
    console.error(err);
    return null;
  }
}

/**
 * calculate distance between 2 points, redis client is used to optimize speed
 * @param from [long, lat]
 * @param to [long, lat]
 * @param redis redis client
 * @returns null | number
 */
export async function getDistance(from: number[], to: number[], redis?: Redis) {
  try {
    // get distance from redis, check 1
    if (redis) {
      const redisDistance = await redis.get(getDistanceKeyRedis(from, to));
      if (redisDistance) {
        return parseFloat(redisDistance);
      }
    }
    // get bird fly distance to filter out near point, check 2
    const birdFlyDistance = coordinatesDistance(from, to);
    if (birdFlyDistance < 2000) {
      return birdFlyDistance;
    }
    // get distance
    const distance = (await getDirection(from, to)).data?.routes[0]?.summary?.distance || null;
    if (redis && distance) {
      void redis.set(getDistanceKeyRedis(from, to), distance);
    }
    return distance || 0;
  } catch (err) {
    console.error(err);
    return null;
  }
}

export const milesToMeters = (miles: number): number => miles / 0.000621371192;
