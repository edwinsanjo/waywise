import 'package:geolocator/geolocator.dart';

class GeoPoint {
  const GeoPoint({
    required this.latitude,
    required this.longitude,
    required this.label,
    required this.isSimulated,
  });

  final double latitude;
  final double longitude;
  final String label;
  final bool isSimulated;
}

class LocationService {
  static const GeoPoint defaultPoint = GeoPoint(
    latitude: 12.9742,
    longitude: 77.6412,
    label: 'Indiranagar Metro Corridor',
    isSimulated: true,
  );

  GeoPoint _cachedLocation = defaultPoint;
  GeoPoint get cachedLocation => _cachedLocation;

  /// Attempts to fetch device GPS via Geolocator with a strict 2s timeout;
  /// gracefully falls back to default urban corridor coordinates when blocked.
  Future<GeoPoint> getCurrentLocation() async {
    try {
      final point = await _resolvePosition().timeout(const Duration(seconds: 2));
      _cachedLocation = point;
      return point;
    } catch (_) {
      return _cachedLocation;
    }
  }

  Future<GeoPoint> _resolvePosition() async {
    final serviceEnabled = await Geolocator.isLocationServiceEnabled();
    if (!serviceEnabled) return defaultPoint;

    var permission = await Geolocator.checkPermission();
    if (permission == LocationPermission.denied) {
      permission = await Geolocator.requestPermission();
    }
    if (permission == LocationPermission.denied ||
        permission == LocationPermission.deniedForever) {
      return defaultPoint;
    }

    final pos = await Geolocator.getCurrentPosition(
      locationSettings: const LocationSettings(
        accuracy: LocationAccuracy.high,
        timeLimit: Duration(seconds: 2),
      ),
    );
    return GeoPoint(
      latitude: pos.latitude,
      longitude: pos.longitude,
      label:
          'Live GPS (${pos.latitude.toStringAsFixed(4)}, ${pos.longitude.toStringAsFixed(4)})',
      isSimulated: false,
    );
  }
}
