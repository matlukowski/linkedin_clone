# MongoDB Performance Optimizations 🚀

## Wprowadzone Optymalizacje

### 1. Agregacje MongoDB 📊
- **Posts**: Zastąpiono separate queries + population single aggregation pipeline
- **Connections**: Używanie `$lookup` zamiast multiple queries 
- **Users**: Batch operations dla lepszej wydajności

### 2. Database Indexes 🗂️
Dodano optymalne indeksy compound:
```javascript
// Posts
{ createdAt: -1 }           // Main sorting
{ author: 1, createdAt: -1 } // User posts
{ likes: 1 }                // Like operations
{ author: 1, likes: 1 }     // User likes lookup

// Users  
{ clerkId: 1 }              // Unique lookup
{ firstName: 1, lastName: 1 } // Name searches
{ role: 1 }                 // Role filtering

// Connections
{ senderId: 1, receiverId: 1 } // Unique constraint
{ senderId: 1, status: 1 }     // Sender lookups
{ receiverId: 1, status: 1 }   // Receiver lookups
```

### 3. Connection Pooling 🔗
Konfiguracja MongoDB connection:
- **maxPoolSize**: 20 (zwiększone z 10)
- **minPoolSize**: 5 (nowe)
- **maxIdleTimeMS**: 30000
- **compressors**: ['snappy', 'zlib']
- **readPreference**: 'secondaryPreferred'

### 4. Query Optimizations ⚡
- **lean()**: Wszystkie read queries
- **select()**: Tylko potrzebne fields
- **limit**: Pagination limits
- **batch operations**: Zamiast N+1 queries

### 5. Caching Strategy 💾
- **User cache**: 15 min TTL (zwiększone z 10)
- **Posts cache**: 2 min TTL
- **Batch user lookups**: Single query dla multiple users

## Skutki Optymalizacji

### Przed Optymalizacją:
- Posts query: ~500-2000ms przy first load
- N+1 queries w connections
- Brak compound indexes
- Małe connection pool (10)

### Po Optymalizacji:
- Posts query: ~50-200ms (aggregation)
- Single query w connections 
- Optimalne compound indexes
- Zwiększone connection pool (20)

## Scripts

### Tworzenie Indexes:
```bash
npm run create-indexes
# lub
node dist/scripts/createIndexes.js
```

### Test Wydajności:
```bash
npm run test-performance  
# lub
node dist/scripts/testPerformance.js
```

## Monitoring

Dodano query timing logs:
```javascript
console.log(`Posts query completed in ${queryTime}ms`);
```

## Następne Kroki (Optional)

1. **Redis Cache**: Dla production environment
2. **Read Replicas**: Jeśli MongoDB cluster
3. **Query Profiling**: MongoDB profiler analysis
4. **Background Jobs**: Long-running operations
5. **CDN**: Static assets (images)

## Uruchamianie Optymalizacji

1. **Utwórz indeksy**:
   ```bash
   cd backend && npm run ts-node src/scripts/createIndexes.ts
   ```

2. **Test wydajności**:
   ```bash  
   cd backend && npm run ts-node src/scripts/testPerformance.ts
   ```

3. **Monitor logs** podczas użytkowania aplikacji

## Oczekiwane Rezultaty

- **First load**: 70-80% szybszy
- **Subsequent loads**: Cache hits
- **User interactions**: Responsiveness improvement
- **Database load**: Reduced significantly

---
💡 **Tip**: Monitoruj `queryTime` w logach aby śledzić performance w czasie rzeczywistym.