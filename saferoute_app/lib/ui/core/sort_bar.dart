import 'package:flutter/material.dart';
import 'theme.dart';

class SortOption {
  const SortOption({
    required this.key,
    required this.label,
    this.defaultAscending = true,
  });

  final String key;
  final String label;
  final bool defaultAscending;
}

class SortFilterBar extends StatelessWidget {
  const SortFilterBar({
    super.key,
    required this.options,
    required this.selectedKey,
    required this.ascending,
    required this.onSortChanged,
    this.trailing,
    this.label = 'Sort by',
  });

  final List<SortOption> options;
  final String selectedKey;
  final bool ascending;
  final void Function(String key, bool ascending) onSortChanged;
  final Widget? trailing;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: const Color(0xFFE2E8F0)),
      ),
      child: Wrap(
        spacing: 8,
        runSpacing: 8,
        crossAxisAlignment: WrapCrossAlignment.center,
        children: [
          Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(
                Icons.sort_rounded,
                size: 18,
                color: SafeRouteColors.primaryNavy,
              ),
              const SizedBox(width: 6),
              Text(
                label,
                style: const TextStyle(
                  fontWeight: FontWeight.w600,
                  fontSize: 13,
                  color: SafeRouteColors.primaryNavy,
                ),
              ),
            ],
          ),
          DropdownButtonHideUnderline(
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 10),
              decoration: BoxDecoration(
                color: SafeRouteColors.surfaceBg,
                borderRadius: BorderRadius.circular(10),
              ),
              child: DropdownButton<String>(
                key: const Key('sort_dropdown'),
                value: selectedKey,
                isDense: true,
                items: options
                    .map(
                      (o) => DropdownMenuItem<String>(
                        value: o.key,
                        child: Text(
                          o.label,
                          style: const TextStyle(fontSize: 13),
                        ),
                      ),
                    )
                    .toList(),
                onChanged: (nextKey) {
                  if (nextKey == null) return;
                  final match = options.firstWhere((o) => o.key == nextKey);
                  onSortChanged(nextKey, match.defaultAscending);
                },
              ),
            ),
          ),
          ActionChip(
            key: const Key('sort_direction_toggle'),
            avatar: Icon(
              ascending ? Icons.arrow_upward : Icons.arrow_downward,
              size: 16,
              color: SafeRouteColors.primaryNavy,
            ),
            label: Text(
              ascending ? 'Asc' : 'Desc',
              style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
            ),
            onPressed: () => onSortChanged(selectedKey, !ascending),
          ),
          ?trailing,
        ],
      ),
    );
  }
}
