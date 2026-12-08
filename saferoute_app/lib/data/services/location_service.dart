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
  /// Attempts to fetch device GPS via Geolocator; gracefully falls back to
  /// Indiranagar Metro Corridor coordinates if permission is denied or on headless web.
  Future<GeoPoint> getCurrentLocation() async {
    try {
      final serviceEnabled = await Geolocator.isLocationServiceEnabled();
      if (!serviceEnabled) {
        return _fallbackPoint('Indiranagar Metro Corridor (Demo GPS)');
      }

      var permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) {
        permission = await Geolocator.requestPermission();
      }
      if (permission == LocationPermission.denied ||
          permission == LocationPermission.deniedForever) {
        return _fallbackPoint('Indiranagar Metro Corridor (Demo GPS)');
      }

      final pos = await Geolocator.getCurrentPosition(
        locationSettings: const LocationSettings(
          accuracy: LocationAccuracy.high,
          timeLimit: Duration(seconds: 5),
        ),
      );
      return GeoPoint(
        latitude: pos.latitude,
        longitude: pos.longitude,
        label:
            'Live GPS (${pos.latitude.toStringAsFixed(4)}, ${pos.longitude.toStringAsFixed(4)})',
        isSimulated: false,
      );
    } catch (_) {
      return _fallbackPoint('Indiranagar Metro Corridor (Demo GPS)');
    }
  }

  GeoPoint _fallbackPoint(String label) {
    return GeoPoint(
      latitude: 12.9742,
      longitude: 77.6412,
      label: label,
      isSimulated: true,
    );
  }
}
