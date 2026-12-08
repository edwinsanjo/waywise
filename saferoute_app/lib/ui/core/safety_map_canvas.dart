import 'package:flutter/material.dart';
import '../../data/models/safe_route_models.dart';
import 'theme.dart';

class SafetyMapCanvas extends StatelessWidget {
  const SafetyMapCanvas({
    super.key,
    required this.routes,
    required this.reports,
    required this.services,
    this.selectedRouteId,
    this.userLat = 12.9742,
    this.userLng = 77.6412,
    this.height = 240,
  });

  final List<SafeRouteOption> routes;
  final List<SafetyReport> reports;
  final List<EmergencyServiceItem> services;
  final int? selectedRouteId;
  final double userLat;
  final double userLng;
  final double height;

  @override
  Widget build(BuildContext context) {
    return Container(
      height: height,
      width: double.infinity,
      decoration: BoxDecoration(
        color: const Color(0xFF0E1B2E),
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: const Color(0xFF1E3A5F)),
      ),
      clipBehavior: Clip.antiAlias,
      child: Stack(
        children: [
          CustomPaint(
            painter: _UrbanSafetyMapPainter(
              routes: routes,
              reports: reports,
              services: services,
              selectedRouteId: selectedRouteId,
              userLat: userLat,
              userLng: userLng,
            ),
            child: const SizedBox.expand(),
          ),
          Positioned(
            left: 12,
            top: 12,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
              decoration: BoxDecoration(
                color: Colors.black.withValues(alpha: 0.62),
                borderRadius: BorderRadius.circular(10),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Icon(
                    Icons.my_location,
                    size: 14,
                    color: SafeRouteColors.safeTeal,
                  ),
                  const SizedBox(width: 6),
                  Text(
                    'GPS ${userLat.toStringAsFixed(4)}, ${userLng.toStringAsFixed(4)}',
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 11,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                ],
              ),
            ),
          ),
          Positioned(
            right: 12,
            bottom: 12,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
              decoration: BoxDecoration(
                color: Colors.black.withValues(alpha: 0.65),
                borderRadius: BorderRadius.circular(10),
              ),
              child: const Wrap(
                spacing: 10,
                children: [
                  _LegendDot(color: Color(0xFF22C55E), label: 'Safe'),
                  _LegendDot(color: Color(0xFFF59E0B), label: 'Caution'),
                  _LegendDot(color: Color(0xFFEF4444), label: 'Hazard'),
                  _LegendDot(color: Color(0xFF38BDF8), label: 'Help'),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _LegendDot extends StatelessWidget {
  const _LegendDot({required this.color, required this.label});

  final Color color;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: 8,
          height: 8,
          decoration: BoxDecoration(color: color, shape: BoxShape.circle),
        ),
        const SizedBox(width: 4),
        Text(label, style: const TextStyle(color: Colors.white, fontSize: 10)),
      ],
    );
  }
}

class _UrbanSafetyMapPainter extends CustomPainter {
  _UrbanSafetyMapPainter({
    required this.routes,
    required this.reports,
    required this.services,
    required this.selectedRouteId,
    required this.userLat,
    required this.userLng,
  });

  final List<SafeRouteOption> routes;
  final List<SafetyReport> reports;
  final List<EmergencyServiceItem> services;
  final int? selectedRouteId;
  final double userLat;
  final double userLng;

  Offset _project(double lat, double lng, Size size) {
    // Center projection around Indiranagar urban corridor
    const minLat = 12.956;
    const maxLat = 12.984;
    const minLng = 77.630;
    const maxLng = 77.656;

    final nx = ((lng - minLng) / (maxLng - minLng)).clamp(0.08, 0.92);
    final ny = (1.0 - (lat - minLat) / (maxLat - minLat)).clamp(0.10, 0.88);
    return Offset(nx * size.width, ny * size.height);
  }

  @override
  void paint(Canvas canvas, Size size) {
    // Street grid lines
    final gridPaint = Paint()
      ..color = const Color(0xFF1A314F)
      ..strokeWidth = 1;
    for (var i = 1; i < 8; i++) {
      final x = size.width * (i / 8);
      canvas.drawLine(Offset(x, 0), Offset(x, size.height), gridPaint);
    }
    for (var j = 1; j < 6; j++) {
      final y = size.height * (j / 6);
      canvas.drawLine(Offset(0, y), Offset(size.width, y), gridPaint);
    }

    // Arterial road lines
    final arterialPaint = Paint()
      ..color = const Color(0xFF234268)
      ..strokeWidth = 4
      ..strokeCap = StrokeCap.round;
    canvas.drawLine(
      Offset(0, size.height * 0.35),
      Offset(size.width, size.height * 0.35),
      arterialPaint,
    );
    canvas.drawLine(
      Offset(size.width * 0.45, 0),
      Offset(size.width * 0.55, size.height),
      arterialPaint,
    );

    // Draw routes
    for (final route in routes) {
      if (route.waypoints.length < 2) continue;
      final isSelected =
          selectedRouteId == null ? route.isRecommended : route.id == selectedRouteId;
      final color = route.safetyScore >= 85
          ? const Color(0xFF22C55E)
          : route.safetyScore >= 70
              ? const Color(0xFFF59E0B)
              : const Color(0xFFFB7185);
      final paint = Paint()
        ..color = isSelected ? color : color.withValues(alpha: 0.42)
        ..strokeWidth = isSelected ? 5 : 2.5
        ..style = PaintingStyle.stroke
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round;

      final path = Path();
      final first = _project(
        route.waypoints.first.lat,
        route.waypoints.first.lng,
        size,
      );
      path.moveTo(first.dx, first.dy);
      for (var i = 1; i < route.waypoints.length; i++) {
        final pt = _project(route.waypoints[i].lat, route.waypoints[i].lng, size);
        path.lineTo(pt.dx, pt.dy);
      }
      canvas.drawPath(path, paint);
    }

    // Draw emergency services
    final servicePaint = Paint()..color = const Color(0xFF38BDF8);
    for (final svc in services.take(6)) {
      final p = _project(svc.latitude, svc.longitude, size);
      canvas.drawCircle(p, 5.5, servicePaint);
      canvas.drawCircle(
        p,
        8,
        Paint()
          ..color = const Color(0xFF38BDF8).withValues(alpha: 0.25)
          ..style = PaintingStyle.stroke
          ..strokeWidth = 2,
      );
    }

    // Draw reported hazards
    final reportPaint = Paint()..color = const Color(0xFFEF4444);
    for (final rep in reports.take(6)) {
      final p = _project(rep.latitude, rep.longitude, size);
      canvas.drawCircle(p, 6, reportPaint);
      canvas.drawCircle(
        p,
        10,
        Paint()
          ..color = const Color(0xFFEF4444).withValues(alpha: 0.3)
          ..style = PaintingStyle.stroke
          ..strokeWidth = 2,
      );
    }

    // Draw User live location marker
    final userPos = _project(userLat, userLng, size);
    canvas.drawCircle(
      userPos,
      14,
      Paint()..color = SafeRouteColors.safeTeal.withValues(alpha: 0.28),
    );
    canvas.drawCircle(userPos, 7, Paint()..color = Colors.white);
    canvas.drawCircle(
      userPos,
      5,
      Paint()..color = SafeRouteColors.safeTeal,
    );
  }

  @override
  bool shouldRepaint(covariant _UrbanSafetyMapPainter oldDelegate) {
    return oldDelegate.selectedRouteId != selectedRouteId ||
        oldDelegate.routes.length != routes.length ||
        oldDelegate.reports.length != reports.length ||
        oldDelegate.userLat != userLat ||
        oldDelegate.userLng != userLng;
  }
}
