export interface CampusZone {
  id: string;
  code: string;
  name: string;
  type: 'academic' | 'library' | 'research' | 'admin' | 'transit' | 'recreation';
  occupancyPercent: number;
  activeSensors: number;
  temperature: string;
  airQualityAqi: number;
  status: 'optimal' | 'busy' | 'maintenance';
}

export interface BuildingDirectoryEntry {
  id: string;
  name: string;
  code: string;
  totalFloors: number;
  departments: string[];
  facilities: string[];
  coordinates: {
    lat: number;
    lng: number;
  };
  connectedNodes: number;
}
