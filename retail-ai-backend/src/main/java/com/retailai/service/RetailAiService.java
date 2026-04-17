package com.retailai.service;

import com.retailai.model.OrderItem;
import com.retailai.repository.OrderItemRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class RetailAiService {

    private final OrderItemRepository orderItemRepository;

    public RetailAiService(OrderItemRepository orderItemRepository) {
        this.orderItemRepository = orderItemRepository;
    }

    public List<String> getRecommendations(String productName) {
        List<OrderItem> allItems = orderItemRepository.findAll();
        
        Map<String, List<OrderItem>> itemsByOrder = allItems.stream()
                .collect(Collectors.groupingBy(OrderItem::getOrderId));
        
        Map<String, Integer> coOccurrenceMap = new HashMap<>();
        
        for (List<OrderItem> orderItems : itemsByOrder.values()) {
            boolean containsProduct = orderItems.stream()
                    .anyMatch(item -> item.getProductName().equalsIgnoreCase(productName));
            
            if (containsProduct) {
                for (OrderItem item : orderItems) {
                    String otherProduct = item.getProductName();
                    if (!otherProduct.equalsIgnoreCase(productName)) {
                        coOccurrenceMap.put(otherProduct, coOccurrenceMap.getOrDefault(otherProduct, 0) + 1);
                    }
                }
            }
        }
        
        return coOccurrenceMap.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(3)
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());
    }

    public List<String> getReminders(String userId) {
        List<OrderItem> userOrders = orderItemRepository.findByUserId(userId);
        if (userOrders.isEmpty()) return Collections.emptyList();
        
        Map<String, List<OrderItem>> itemsByProduct = userOrders.stream()
                .collect(Collectors.groupingBy(OrderItem::getProductName));
        
        List<String> reminders = new ArrayList<>();
        LocalDate today = LocalDate.now();
        
        for (Map.Entry<String, List<OrderItem>> entry : itemsByProduct.entrySet()) {
            String product = entry.getKey();
            List<OrderItem> productOrders = entry.getValue();
            
            if (productOrders.size() < 2) continue; 
            
            productOrders.sort(Comparator.comparing(OrderItem::getOrderDate));
            
            long totalDays = 0;
            for (int i = 1; i < productOrders.size(); i++) {
                long days = ChronoUnit.DAYS.between(productOrders.get(i-1).getOrderDate(), productOrders.get(i).getOrderDate());
                totalDays += days;
            }
            
            long avgInterval = totalDays / (productOrders.size() - 1);
            LocalDate lastOrderDate = productOrders.get(productOrders.size() - 1).getOrderDate();
            LocalDate predictedNextOrder = lastOrderDate.plusDays(avgInterval);
            
            long daysUntilNext = ChronoUnit.DAYS.between(today, predictedNextOrder);
            
            if (daysUntilNext <= 3 && daysUntilNext >= -2) {
                String dayString = daysUntilNext == 0 ? "today" : 
                                   (daysUntilNext == 1 ? "tomorrow" : 
                                   (daysUntilNext > 1 ? "in " + daysUntilNext + " days" : 
                                   "recently"));
                reminders.add("You may need to reorder " + product + " " + dayString);
            }
        }
        
        return reminders;
    }

    public void trainModel() {
        orderItemRepository.deleteAll();
        LocalDate today = LocalDate.now();
        
        orderItemRepository.save(new OrderItem(null, "o1", "u1", "Milk", today.minusDays(19)));
        orderItemRepository.save(new OrderItem(null, "o1", "u1", "Bread", today.minusDays(19)));
        orderItemRepository.save(new OrderItem(null, "o2", "u1", "Milk", today.minusDays(12)));
        orderItemRepository.save(new OrderItem(null, "o2", "u1", "Bread", today.minusDays(12)));
        orderItemRepository.save(new OrderItem(null, "o3", "u1", "Milk", today.minusDays(5)));
        orderItemRepository.save(new OrderItem(null, "o3", "u1", "Bread", today.minusDays(5)));
        
        orderItemRepository.save(new OrderItem(null, "o4", "u2", "Coffee", today.minusDays(10)));
        orderItemRepository.save(new OrderItem(null, "o4", "u2", "Sugar", today.minusDays(10)));
        orderItemRepository.save(new OrderItem(null, "o5", "u3", "Coffee", today.minusDays(1)));
        orderItemRepository.save(new OrderItem(null, "o5", "u3", "Sugar", today.minusDays(1)));
        orderItemRepository.save(new OrderItem(null, "o5", "u3", "Milk", today.minusDays(1)));
    }
}
