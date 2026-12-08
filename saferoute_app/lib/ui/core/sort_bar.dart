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
    final palette = context.palette;
    final cardColor = Theme.of(context).cardTheme.color;

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: cardColor,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: palette.hairline),
      ),
      child: Wrap(
        spacing: 10,
        runSpacing: 8,
        crossAxisAlignment: WrapCrossAlignment.center,
        children: [
          Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(Icons.sort_rounded, size: 18, color: palette.safe),
              const SizedBox(width: 6),
              Text(
                label,
                style: const TextStyle(
                  fontWeight: FontWeight.w700,
                  fontSize: 13,
                ),
              ),
            ],
          ),
          DropdownButtonHideUnderline(
            child: Container(
              height: 40,
              padding: const EdgeInsets.symmetric(horizontal: 12),
              decoration: BoxDecoration(
                color: palette.subtleSurface,
                borderRadius: BorderRadius.circular(10),
                border: Border.all(color: palette.hairline),
              ),
              child: DropdownButton<String>(
                key: const Key('sort_dropdown'),
                value: selectedKey,
                isDense: true,
                borderRadius: BorderRadius.circular(12),
                items: options
                    .map(
                      (o) => DropdownMenuItem<String>(
                        value: o.key,
                        child: Text(
                          o.label,
                          style: const TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w600,
                          ),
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
          SizedBox(
            height: 40,
            child: OutlinedButton.icon(
              key: const Key('sort_direction_toggle'),
              style: OutlinedButton.styleFrom(
                minimumSize: const Size(48, 40),
                padding: const EdgeInsets.symmetric(horizontal: 12),
                backgroundColor: palette.subtleSurface,
              ),
              onPressed: () => onSortChanged(selectedKey, !ascending),
              icon: Icon(
                ascending ? Icons.arrow_upward : Icons.arrow_downward,
                size: 16,
              ),
              label: Text(
                ascending ? 'Asc' : 'Desc',
                style: const TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w700,
                ),
              ),
            ),
          ),
          ?trailing,
        ],
      ),
    );
  }
}
