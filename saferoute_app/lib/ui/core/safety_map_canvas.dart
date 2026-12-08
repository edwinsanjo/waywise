import 'package:flutter/material.dart';
import '../../data/models/safe_route_models.dart';
import 'theme.dart';

class SafetyMapCanvas extends StatefulWidget {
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
  State<SafetyMapCanvas> createState() => _SafetyMapCanvasState();
}

class _SafetyMapCanvasState extends State<SafetyMapCanvas>
    with SingleTickerProviderStateMixin {
  late final AnimationController _pulseCtrl;
  bool _showRoutes = true;
  bool _showReports = true;
  bool _showServices = true;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (MediaQuery.disableAnimationsOf(context)) {
      _pulseCtrl.stop();
    } else if (!_pulseCtrl.isAnimating) {
      _pulseCtrl.repeat(reverse: true);
    }
  }

  @override
  void initState() {
    super.initState();
    _pulseCtrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1800),
    );
  }

  @override
  void dispose() {
    _pulseCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final visibleRoutes =
        _showRoutes ? widget.routes : const <SafeRouteOption>[];
    final visibleReports =
        _showReports ? widget.reports : const <SafetyReport>[];
    final visibleServices =
        _showServices ? widget.services : const <EmergencyServiceItem>[];

    return Container(
      height: widget.height,
      width: double.infinity,
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF0A1422) : const Color(0xFF0E1B2E),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: isDark ? SafeRouteColors.darkOutline : const Color(0xFF1F3654),
        ),
      ),
      clipBehavior: Clip.antiAlias,
      child: Stack(
        children: [
          AnimatedBuilder(
            animation: _pulseCtrl,
            builder: (context, _) {
              return CustomPaint(
                painter: _UrbanSafetyMapPainter(
                  routes: visibleRoutes,
                  reports: visibleReports,
                  services: visibleServices,
                  selectedRouteId: widget.selectedRouteId,
                  userLat: widget.userLat,
                  userLng: widget.userLng,
                  pulse: _pulseCtrl.value,
                ),
                child: const SizedBox.expand(),
              );
            },
          ),
          Positioned(
            left: 12,
            top: 12,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
              decoration: BoxDecoration(
                color: const Color(0xCC09121F),
                borderRadius: BorderRadius.circular(10),
                border: Border.all(color: Colors.white12),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Icon(
                    Icons.my_location,
                    size: 14,
                    color: Color(0xFF2DD4BF),
                  ),
                  const SizedBox(width: 6),
                  Text(
                    'GPS ${widget.userLat.toStringAsFixed(4)}, ${widget.userLng.toStringAsFixed(4)}',
                    style: tabularNumericStyle.copyWith(
                      color: Colors.white,
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ],
              ),
            ),
          ),
          Positioned(
            right: 12,
            top: 10,
            child: Wrap(
              spacing: 6,
              children: [
                if (widget.routes.isNotEmpty)
                  _LayerToggleChip(
                    label: 'Routes',
                    active: _showRoutes,
                    color: const Color(0xFF22C55E),
                    onTap: () => setState(() => _showRoutes = !_showRoutes),
                  ),
                if (widget.reports.isNotEmpty)
                  _LayerToggleChip(
                    label: 'Hazards (${widget.reports.length})',
                    active: _showReports,
                    color: const Color(0xFFEF4444),
                    onTap: () => setState(() => _showReports = !_showReports),
                  ),
                if (widget.services.isNotEmpty)
                  _LayerToggleChip(
                    label: 'Help (${widget.services.length})',
                    active: _showServices,
                    color: const Color(0xFF38BDF8),
                    onTap: () => setState(() => _showServices = !_showServices),
                  ),
              ],
            ),
          ),
          Positioned(
            right: 12,
            bottom: 12,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
              decoration: BoxDecoration(
                color: const Color(0xCC09121F),
                borderRadius: BorderRadius.circular(10),
                border: Border.all(color: Colors.white12),
              ),
              child: const Wrap(
                spacing: 10,
                children: [
                  _LegendDot(color: Color(0xFF22C55E), label: 'Safe Corridor'),
                  _LegendDot(color: Color(0xFFF59E0B), label: 'Caution'),
                  _LegendDot(color: Color(0xFFEF4444), label: 'Hazard'),
                  _LegendDot(color: Color(0xFF38BDF8), label: 'Emergency Hub'),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _LayerToggleChip extends StatelessWidget {
  const _LayerToggleChip({
    required this.label,
    required this.active,
    required this.color,
    required this.onTap,
  });

  final String label;
  final bool active;
  final Color color;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(8),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 5),
        decoration: BoxDecoration(
          color: active ? const Color(0xDD09121F) : const Color(0x8809121F),
          borderRadius: BorderRadius.circular(8),
          border: Border.all(
            color: active ? color.withValues(alpha: 0.75) : Colors.white24,
          ),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 7,
              height: 7,
              decoration: BoxDecoration(
                color: active ? color : Colors.white38,
                shape: BoxShape.circle,
              ),
            ),
            const SizedBox(width: 5),
            Text(
              label,
              style: TextStyle(
                color: active ? Colors.white : Colors.white60,
                fontSize: 11,
                fontWeight: FontWeight.w600,
              ),
            ),
          ],
        ),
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
        Text(
          label,
          style: const TextStyle(color: Colors.white, fontSize: 10),
        ),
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
    required this.pulse,
  });

  final List<SafeRouteOption> routes;
  final List<SafetyReport> reports;
  final List<EmergencyServiceItem> services;
  final int? selectedRouteId;
  final double userLat;
  final double userLng;
  final double pulse;

  Offset _project(double lat, double lng, Size size) {
    const minLat = 12.956;
    const maxLat = 12.984;
    const minLng = 77.630;
    const maxLng = 77.656;

    final nx = ((lng - minLng) / (maxLng - minLng)).clamp(0.08, 0.92);
    final ny = (1.0 - (lat - minLat) / (maxLat - minLat)).clamp(0.14, 0.84);
    return Offset(nx * size.width, ny * size.height);
  }

  @override
  void paint(Canvas canvas, Size size) {
    // Cartographic district blocks
    final blockPaint = Paint()..color = const Color(0xFF12233B);
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(size.width * 0.08, size.height * 0.14, size.width * 0.24,
            size.height * 0.26),
        const Radius.circular(8),
      ),
      blockPaint,
    );
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(size.width * 0.64, size.height * 0.44, size.width * 0.26,
            size.height * 0.30),
        const Radius.circular(8),
      ),
      blockPaint,
    );

    // Street grid
    final gridPaint = Paint()
      ..color = const Color(0xFF192E4A)
      ..strokeWidth = 1;
    for (var i = 1; i < 9; i++) {
      final x = size.width * (i / 9);
      canvas.drawLine(Offset(x, 0), Offset(x, size.height), gridPaint);
    }
    for (var j = 1; j < 6; j++) {
      final y = size.height * (j / 6);
      canvas.drawLine(Offset(0, y), Offset(size.width, y), gridPaint);
    }

    // Arterial corridors
    final arterialPaint = Paint()
      ..color = const Color(0xFF233F63)
      ..strokeWidth = 4.5
      ..strokeCap = StrokeCap.round;
    canvas.drawLine(
      Offset(0, size.height * 0.36),
      Offset(size.width, size.height * 0.36),
      arterialPaint,
    );
    canvas.drawLine(
      Offset(size.width * 0.44, 0),
      Offset(size.width * 0.56, size.height),
      arterialPaint,
    );

    // Routes
    for (final route in routes) {
      if (route.waypoints.length < 2) continue;
      final isSelected = selectedRouteId == null
          ? route.isRecommended
          : route.id == selectedRouteId;
      final color = route.safetyScore >= 85
          ? const Color(0xFF22C55E)
          : route.safetyScore >= 70
              ? const Color(0xFFF59E0B)
              : const Color(0xFFFB7185);

      if (isSelected) {
        final glowPaint = Paint()
          ..color = color.withValues(alpha: 0.22)
          ..strokeWidth = 11
          ..style = PaintingStyle.stroke
          ..strokeCap = StrokeCap.round
          ..strokeJoin = StrokeJoin.round;
        final glowPath = Path();
        final p0 = _project(
          route.waypoints.first.lat,
          route.waypoints.first.lng,
          size,
        );
        glowPath.moveTo(p0.dx, p0.dy);
        for (var i = 1; i < route.waypoints.length; i++) {
          final p = _project(
            route.waypoints[i].lat,
            route.waypoints[i].lng,
            size,
          );
          glowPath.lineTo(p.dx, p.dy);
        }
        canvas.drawPath(glowPath, glowPaint);
      }

      final paint = Paint()
        ..color = isSelected ? color : color.withValues(alpha: 0.42)
        ..strokeWidth = isSelected ? 4.5 : 2.2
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
        final pt = _project(
          route.waypoints[i].lat,
          route.waypoints[i].lng,
          size,
        );
        path.lineTo(pt.dx, pt.dy);
      }
      canvas.drawPath(path, paint);

      if (isSelected) {
        for (final wp in route.waypoints) {
          final pt = _project(wp.lat, wp.lng, size);
          canvas.drawCircle(pt, 4.5, Paint()..color = Colors.white);
          canvas.drawCircle(pt, 2.8, Paint()..color = color);
        }
      }
    }

    // Emergency services
    final servicePaint = Paint()..color = const Color(0xFF38BDF8);
    for (final svc in services.take(7)) {
      final p = _project(svc.latitude, svc.longitude, size);
      canvas.drawCircle(
        p,
        8.5,
        Paint()..color = const Color(0xFF38BDF8).withValues(alpha: 0.2),
      );
      canvas.drawCircle(p, 5, servicePaint);
    }

    // Reported hazards
    final reportPaint = Paint()..color = const Color(0xFFEF4444);
    for (final rep in reports.take(7)) {
      final p = _project(rep.latitude, rep.longitude, size);
      canvas.drawCircle(
        p,
        10 + (pulse * 2.5),
        Paint()
          ..color = const Color(0xFFEF4444).withValues(alpha: 0.22)
          ..style = PaintingStyle.stroke
          ..strokeWidth = 2,
      );
      canvas.drawCircle(p, 5.5, reportPaint);
    }

    // User live location marker with gentle animated pulse
    final userPos = _project(userLat, userLng, size);
    canvas.drawCircle(
      userPos,
      12 + (pulse * 7),
      Paint()..color = const Color(0xFF2DD4BF).withValues(alpha: 0.25 - (pulse * 0.12)),
    );
    canvas.drawCircle(userPos, 7.5, Paint()..color = Colors.white);
    canvas.drawCircle(userPos, 5.2, Paint()..color = const Color(0xFF0D9488));
  }

  @override
  bool shouldRepaint(covariant _UrbanSafetyMapPainter oldDelegate) {
    return oldDelegate.selectedRouteId != selectedRouteId ||
        oldDelegate.routes.length != routes.length ||
        oldDelegate.reports.length != reports.length ||
        oldDelegate.services.length != services.length ||
        oldDelegate.userLat != userLat ||
        oldDelegate.userLng != userLng ||
        oldDelegate.pulse != pulse;
  }
}
